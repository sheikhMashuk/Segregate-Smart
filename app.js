(function () {
  "use strict";

  angular
    .module("segregateSmartApp", [])
    .controller("WasteGuideController", WasteGuideController);

  function WasteGuideController($window, $http) {
    var vm = this;
    var storageKey = "segregate-smart-habits";
    var appConfig = $window.APP_CONFIG || {};

    vm.categories = ["Wet Waste", "Dry Waste", "E-Waste", "Hazardous", "Sanitary"];
    vm.activeCategory = "All";
    vm.searchText = "";
    vm.quickItem = "";
    vm.quickResult = null;
    vm.smartReady = Boolean(appConfig.openRouterApiKey);
    vm.smartQuestion = "";
    vm.smartAnswer = "";
    vm.smartError = "";
    vm.smartLoading = false;
    vm.smartModelUsed = "";
    vm.items = [
      {
        name: "Fruit peels",
        category: "Wet Waste",
        bin: "Green bin",
        disposal: "Collect separately as organic waste. It can be composted at home or sent for wet waste collection.",
        reason: "Organic waste can become compost instead of producing harmful mixed waste.",
        mistake: "Throwing it into dry waste with paper and plastic."
      },
      {
        name: "Leftover cooked food",
        category: "Wet Waste",
        bin: "Green bin",
        disposal: "Wrap lightly if needed and add only to wet waste. Avoid mixing with plastic packaging.",
        reason: "Food waste decomposes quickly and should stay separated from recyclables.",
        mistake: "Putting food leftovers inside plastic covers and sending both together."
      },
      {
        name: "Milk packet",
        category: "Dry Waste",
        bin: "Blue bin",
        disposal: "Rinse it, dry it, and place it with recyclable dry waste.",
        reason: "Clean recyclable plastic has better chances of being processed properly.",
        mistake: "Discarding dirty packets with wet waste."
      },
      {
        name: "Cardboard box",
        category: "Dry Waste",
        bin: "Blue bin",
        disposal: "Flatten the box and keep it dry before placing it in the dry waste stream.",
        reason: "Dry paper and cardboard are easier to recycle when uncontaminated.",
        mistake: "Throwing oily or food-stained boxes with recyclable paper."
      },
      {
        name: "Newspaper",
        category: "Dry Waste",
        bin: "Blue bin",
        disposal: "Bundle it or stack it in dry condition and keep it separate from wet waste.",
        reason: "Paper recycling depends on clean material quality.",
        mistake: "Using old paper to wrap wet kitchen waste."
      },
      {
        name: "Used batteries",
        category: "Hazardous",
        bin: "Hazardous waste drop-off",
        disposal: "Store in a small safe container and hand them to an authorized collection point.",
        reason: "Batteries can leak toxic chemicals into soil and water.",
        mistake: "Throwing batteries into normal household bins."
      },
      {
        name: "Expired medicines",
        category: "Hazardous",
        bin: "Pharmacy or hazardous collection",
        disposal: "Keep them sealed and give them to approved medical or hazardous disposal centers.",
        reason: "Medicines should not enter normal waste or water systems.",
        mistake: "Flushing tablets or syrups into sinks."
      },
      {
        name: "Broken charger",
        category: "E-Waste",
        bin: "E-waste collection point",
        disposal: "Store safely and submit to e-waste drives, repair shops, or authorized collectors.",
        reason: "Electronic parts contain recoverable material and unsafe components.",
        mistake: "Putting cables and chargers into dry waste."
      },
      {
        name: "Old earphones",
        category: "E-Waste",
        bin: "E-waste collection point",
        disposal: "Bundle them neatly and send them with e-waste items.",
        reason: "Small electronics should not be mixed with recyclable paper or plastic.",
        mistake: "Discarding them inside desk bins as regular trash."
      },
      {
        name: "Sanitary pads",
        category: "Sanitary",
        bin: "Red or marked sanitary bin",
        disposal: "Wrap securely in paper, label if required, and dispose of it in the sanitary waste stream.",
        reason: "Sanitary waste needs careful handling to protect workers and public hygiene.",
        mistake: "Leaving it unwrapped in mixed household waste."
      },
      {
        name: "Diapers",
        category: "Sanitary",
        bin: "Red or marked sanitary bin",
        disposal: "Wrap well, seal if possible, and place only in sanitary waste collection.",
        reason: "It is non-recyclable and needs isolated handling.",
        mistake: "Mixing diapers with compostable wet waste."
      },
      {
        name: "Glass bottle",
        category: "Dry Waste",
        bin: "Blue bin",
        disposal: "Rinse it, check that it is unbroken, and place it separately in dry recyclable waste.",
        reason: "Glass can be recycled when collected without food contamination.",
        mistake: "Throwing broken glass loosely without care."
      }
    ];
    vm.valuePoints = [
      {
        title: "Instant access",
        copy: "People can use the website immediately because there is no signup, login, or personal data collection."
      },
      {
        title: "Better public hygiene",
        copy: "Correct segregation reduces unsafe handling and helps sanitation workers deal with waste more safely."
      },
      {
        title: "Built-in plus smart guidance",
        copy: "Common items are handled by the database, while unusual questions can be answered by the AI assistant."
      }
    ];
    vm.smartPrompts = [
      "How should I dispose of a broken CFL bulb safely?",
      "Can a greasy pizza box go into dry waste?",
      "I have old paint cans and used batteries. What should I do?"
    ];
    vm.habits = loadHabits();
    vm.categorySummary = buildCategorySummary();

    vm.setCategory = setCategory;
    vm.filteredItems = filteredItems;
    vm.classifyItem = classifyItem;
    vm.completedHabits = completedHabits;
    vm.progressScore = progressScore;
    vm.saveHabits = saveHabits;
    vm.useSmartPrompt = useSmartPrompt;
    vm.askSmartGuide = askSmartGuide;

    function setCategory(category) {
      vm.activeCategory = category;
    }

    function filteredItems() {
      return vm.items.filter(function (item) {
        var matchesCategory = vm.activeCategory === "All" || item.category === vm.activeCategory;
        var query = (vm.searchText || "").toLowerCase().trim();
        var matchesText =
          !query ||
          item.name.toLowerCase().indexOf(query) !== -1 ||
          item.category.toLowerCase().indexOf(query) !== -1 ||
          item.disposal.toLowerCase().indexOf(query) !== -1;

        return matchesCategory && matchesText;
      });
    }

    function classifyItem() {
      var query = (vm.quickItem || "").toLowerCase().trim();

      if (!query) {
        vm.quickResult = null;
        return;
      }

      vm.quickResult = vm.items.find(function (item) {
        return item.name.toLowerCase().indexOf(query) !== -1;
      }) || null;
    }

    function completedHabits() {
      return vm.habits.filter(function (habit) {
        return habit.done;
      }).length;
    }

    function progressScore() {
      return Math.round((completedHabits() / vm.habits.length) * 100);
    }

    function useSmartPrompt(prompt) {
      vm.smartQuestion = prompt;
    }

    function askSmartGuide() {
      var question = (vm.smartQuestion || "").trim();

      if (!question) {
        vm.smartError = "Please type a waste-related question first.";
        vm.smartAnswer = "";
        return;
      }

      if (!appConfig.openRouterApiKey) {
        vm.smartError = "AI is not active in this copy because no local OpenRouter key is configured.";
        vm.smartAnswer = "";
        return;
      }

      vm.smartLoading = true;
      vm.smartError = "";
      vm.smartAnswer = "";
      vm.smartModelUsed = "";

      $http({
        method: "POST",
        url: "https://openrouter.ai/api/v1/chat/completions",
        headers: {
          Authorization: "Bearer " + appConfig.openRouterApiKey,
          "Content-Type": "application/json",
          "HTTP-Referer": appConfig.siteUrl || $window.location.href,
          "X-OpenRouter-Title": appConfig.siteTitle || "Segregate Smart"
        },
        data: {
          model: appConfig.openRouterModel || "openrouter/free",
          temperature: 0.3,
          max_tokens: 350,
          messages: [
            {
              role: "system",
              content: "You are a concise waste segregation assistant for a student AngularJS project. Answer in plain text with these labels: Suggested category, What to do, Safety note, Reuse or reduction idea, Why it matters. If disposal rules vary by city, mention that local municipal guidance should be checked."
            },
            {
              role: "user",
              content: question
            }
          ]
        }
      }).then(function (response) {
        var data = response.data || {};
        var choice = (data.choices && data.choices[0]) || {};
        var message = choice.message || {};
        vm.smartAnswer = normalizeContent(message.content) || "The assistant returned an empty response. Please try rephrasing the question.";
        vm.smartModelUsed = data.model || "";
      }).catch(function (error) {
        var responseData = (error && error.data) || {};
        var apiMessage = responseData.error && responseData.error.message;
        vm.smartError = apiMessage || "The AI request could not be completed right now. Please try again in a moment.";
      }).finally(function () {
        vm.smartLoading = false;
      });
    }

    function saveHabits() {
      $window.localStorage.setItem(storageKey, angular.toJson(vm.habits));
    }

    function loadHabits() {
      var saved = $window.localStorage.getItem(storageKey);

      if (saved) {
        try {
          return angular.fromJson(saved);
        } catch (error) {
          $window.localStorage.removeItem(storageKey);
        }
      }

      return [
        {
          title: "Separate wet and dry waste every day",
          note: "This is the most important basic step.",
          done: true
        },
        {
          title: "Clean at least three recyclable packages this week",
          note: "Clean material is easier to recycle.",
          done: false
        },
        {
          title: "Keep batteries and chargers out of normal bins",
          note: "Create one safe e-waste corner at home.",
          done: false
        },
        {
          title: "Explain segregation rules to one family member",
          note: "Awareness grows faster when the whole home participates.",
          done: false
        }
      ];
    }

    function buildCategorySummary() {
      return vm.categories.map(function (category) {
        return {
          name: category,
          count: vm.items.filter(function (item) {
            return item.category === category;
          }).length,
          note: categoryNote(category)
        };
      });
    }

    function categoryNote(category) {
      var notes = {
        "Wet Waste": "Biodegradable household waste such as food scraps and peels.",
        "Dry Waste": "Clean recyclable material like paper, plastic, and glass.",
        "E-Waste": "Electronic items that need special collection or recycling.",
        "Hazardous": "Items that may be toxic, reactive, or unsafe in regular bins.",
        "Sanitary": "Personal hygiene waste that needs safe and separate handling."
      };

      return notes[category];
    }

    function normalizeContent(content) {
      if (angular.isString(content)) {
        return content;
      }

      if (angular.isArray(content)) {
        return content.map(function (part) {
          if (angular.isString(part)) {
            return part;
          }

          return part && part.text ? part.text : "";
        }).join("\n").trim();
      }

      return "";
    }
  }

  WasteGuideController.$inject = ["$window", "$http"];
})();
