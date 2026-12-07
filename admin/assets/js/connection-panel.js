/**
 * "AI connection" panel: provider, key, model, connection test.
 */
(function (window, document) {
	'use strict';

	var cfg = window.FlowAssistantSEO;
	if (!cfg || !cfg.KeyStore) {
		return;
	}

	var store = cfg.KeyStore;
	var i18n = cfg.i18n || {};

	var providerSelect = document.getElementById('fas-provider');
	var keyInput = document.getElementById('fas-key');
	var sessionCheckbox = document.getElementById('fas-session-only');
	var modelInput = document.getElementById('fas-model');
	var modelList = document.getElementById('fas-models');
	var cardsBox = document.getElementById('fas-model-cards');
	var keyState = document.getElementById('fas-key-state');
	var status = document.getElementById('fas-status');
	var testButton = document.getElementById('fas-test');
	var clearButton = document.getElementById('fas-clear');

	if (!providerSelect || !keyInput || !modelInput || !status) {
		return;
	}

	function findProvider(id) {
		var list = cfg.providers || [];
		for (var i = 0; i < list.length; i++) {
			if (list[i].id === id) {
				return list[i];
			}
		}
		return null;
	}

	function show(message, type) {
		status.textContent = message;
		status.className = 'fas-status' + (type ? ' fas-status--' + type : '');
	}

	function currentProvider() {
		return providerSelect.value;
	}

	function refreshKeyState() {
		var provider = currentProvider();
		var hasKey = store.getKey(provider) !== '';
		var sessionOnly = hasKey && store.isSessionOnly(provider);

		if (hasKey) {
			keyState.textContent = sessionOnly ? i18n.hasKeySession : i18n.hasKey;
			keyInput.placeholder = '••••••••••••';
		} else {
			keyState.textContent = i18n.hasNoKey;
			keyInput.placeholder = '';
		}
		sessionCheckbox.checked = sessionOnly;
	}

	// A model name must belong to the chosen provider.
	var MODEL_PATTERNS = {
		anthropic: /^claude/i,
		openai: /^(gpt|o\d|chatgpt|ft:)/i,
		gemini: /^(gemini|models\/gemini)/i
	};

	function modelMatches(provider, model) {
		var pattern = MODEL_PATTERNS[provider];
		return !pattern || !model || pattern.test(model);
	}

	function mismatchMessage(provider) {
		var info = findProvider(provider);
		return (i18n.modelMismatch || '').replace(/%s/g, info ? info.label : provider);
	}

	function loadModelPreference() {
		var provider = currentProvider();
		var saved = store.getPref('model:' + provider);
		var info = findProvider(provider);
		// A saved name from another provider is ignored.
		if (saved && !modelMatches(provider, saved)) {
			saved = '';
			store.setPref('model:' + provider, '');
		}
		modelInput.value = saved || (info ? info.defaultModel : '');
		renderCards();
		refreshSuggestions();
	}

	// Models listed by each provider for the key that was tested.
	var listedModels = {};

	/**
	 * Marks the card of the chosen model. After a connection test, only this
	 * card says whether the key lists the model.
	 */
	function markSelected() {
		if (!cardsBox) {
			return;
		}
		var current = modelInput.value.trim();
		var listed = listedModels[currentProvider()];
		Array.prototype.forEach.call(cardsBox.querySelectorAll('.fas-model-card'), function (card) {
			var selected = card.getAttribute('data-model') === current;
			card.classList.toggle('is-selected', selected);
			card.querySelector('input').checked = selected;

			var available = selected && listed ? listed.indexOf(current) !== -1 : null;
			card.classList.toggle('is-available', available === true);
			card.classList.toggle('is-unavailable', available === false);
			card.querySelector('.fas-model-status').textContent = available === null ? '' : (available ? i18n.modelOk : i18n.modelMissing);
		});
	}

	function chooseModel(id) {
		modelInput.value = id;
		store.setPref('model:' + currentProvider(), id);
		markSelected();
	}

	function text(tag, className, content) {
		var element = document.createElement(tag);
		element.className = className;
		element.textContent = content;
		return element;
	}

	/**
	 * The four main models of the chosen provider, as cards to click.
	 */
	function renderCards() {
		if (!cardsBox) {
			return;
		}
		while (cardsBox.firstChild) {
			cardsBox.removeChild(cardsBox.firstChild);
		}
		var info = findProvider(currentProvider());
		((info && info.models) || []).forEach(function (model) {
			var card = document.createElement('label');
			card.className = 'fas-model-card';
			card.setAttribute('data-model', model.id);

			var radio = document.createElement('input');
			radio.type = 'radio';
			radio.name = 'fas-model-choice';
			radio.value = model.id;
			radio.addEventListener('change', function () {
				chooseModel(model.id);
			});

			var title = document.createElement('span');
			title.className = 'fas-model-name';
			title.appendChild(radio);
			title.appendChild(document.createTextNode(model.label));

			card.appendChild(title);
			card.appendChild(text('span', 'fas-model-meta', model.tier));
			if (model.note) {
				card.appendChild(text('span', 'fas-model-meta fas-model-note', model.note));
			}
			card.appendChild(text('span', 'fas-model-status', ''));
			cardsBox.appendChild(card);
		});
		markSelected();
	}

	/**
	 * After a connection test: remembers the models listed for the key.
	 */
	function markAvailability(models) {
		listedModels[currentProvider()] = models.map(function (model) {
			return model.id;
		});
		markSelected();
		refreshSuggestions();
	}

	function keyToUse() {
		return keyInput.value.trim() || store.getKey(currentProvider());
	}

	function isGeminiBusy(error) {
		return cfg.Errors.isGeminiBusy(error, currentProvider());
	}

	function errorMessage(error) {
		return cfg.Errors.message(error, currentProvider());
	}

	/**
	 * Suggestions of the "other model" field: the four main models of the
	 * chosen provider, then the other models its key lists after a test.
	 */
	function refreshSuggestions() {
		while (modelList.firstChild) {
			modelList.removeChild(modelList.firstChild);
		}
		var provider = currentProvider();
		var info = findProvider(provider);
		var ids = ((info && info.models) || []).map(function (model) {
			return model.id;
		});
		(listedModels[provider] || []).forEach(function (id) {
			if (ids.indexOf(id) === -1 && modelMatches(provider, id)) {
				ids.push(id);
			}
		});
		ids.forEach(function (id) {
			var option = document.createElement('option');
			option.value = id;
			modelList.appendChild(option);
		});
	}

	function refreshKeyLink() {
		var provider = currentProvider();
		Array.prototype.forEach.call(document.querySelectorAll('.fas-key-link'), function (link) {
			link.hidden = link.getAttribute('data-provider') !== provider;
		});
	}

	providerSelect.addEventListener('change', function () {
		keyInput.value = '';
		show('', '');
		refreshKeyLink();
		refreshKeyState();
		loadModelPreference();
		store.setPref('provider', currentProvider());
	});

	modelInput.addEventListener('change', function () {
		var value = modelInput.value.trim();
		if (value && modelMatches(currentProvider(), value)) {
			store.setPref('model:' + currentProvider(), value);
			show('', '');
		} else if (value) {
			show(mismatchMessage(currentProvider()), 'error');
		}
		markSelected();
	});

	testButton.addEventListener('click', function () {
		var provider = currentProvider();
		var adapter = cfg.adapters && cfg.adapters[provider];
		var key = keyToUse();

		if (!key) {
			show(i18n.noKey, 'error');
			return;
		}
		if (!adapter) {
			show(i18n.unexpected.replace('%s', provider), 'error');
			return;
		}

		testButton.disabled = true;
		show(i18n.testing, '');

		var typedKey = keyInput.value.trim();
		adapter.listModels(key).then(function (models) {
			markAvailability(models);
			var saved = false;
			if (typedKey) {
				// A key that works is kept in this browser, so that it is still there after a reload.
				saved = store.setKey(provider, typedKey, sessionCheckbox.checked);
				if (saved) {
					keyInput.value = '';
					refreshKeyState();
				}
			}
			var info = findProvider(provider);
			if (!modelInput.value.trim() && models.length) {
				var preferred = info && models.some(function (m) { return m.id === info.defaultModel; });
				modelInput.value = preferred ? info.defaultModel : models[0].id;
			}
			var message = (i18n.testOk || '').replace('%d', models.length);
			if (saved) {
				message += ' ' + (sessionCheckbox.checked ? i18n.savedSession : i18n.savedLocal);
			}
			if (!modelMatches(provider, modelInput.value.trim())) {
				show(message + ' ' + mismatchMessage(provider), 'error');
				return;
			}
			show(message, 'ok');
		}).catch(function (error) {
			show(errorMessage(error), 'error');
		}).then(function () {
			testButton.disabled = false;
		});
	});

	clearButton.addEventListener('click', function () {
		store.clearKey(currentProvider());
		keyInput.value = '';
		refreshKeyState();
		show(i18n.cleared, 'ok');
	});

	cfg.errorMessage = errorMessage;
	cfg.isGeminiBusy = isGeminiBusy;
	cfg.modelMatches = modelMatches;
	cfg.modelMismatchMessage = mismatchMessage;
	cfg.getConnection = function () {
		return {
			provider: currentProvider(),
			key: keyToUse(),
			model: modelInput.value.trim()
		};
	};

	var savedProvider = store.getPref('provider');
	var savedInfo = findProvider(savedProvider);
	if (savedInfo && savedInfo.enabled) {
		providerSelect.value = savedProvider;
	}
	refreshKeyLink();
	refreshKeyState();
	loadModelPreference();
})(window, document);
