/**
 * Article generator: asks the AI from the browser, then sends the result to
 * WordPress so that it creates a draft. The API key never leaves the browser.
 */
(function (window, document) {
	'use strict';

	var cfg = window.FlowAssistantSEO;
	var form = document.getElementById('fas-generator-form');
	if (!cfg || !cfg.Prompt || !cfg.Retry || !cfg.getConnection || !cfg.rest || !form) {
		return;
	}

	var i18n = cfg.i18n || {};
	var data = cfg.form || {};

	var elementorCheckbox = document.getElementById('fas-elementor');
	var categorySelect = document.getElementById('fas-category');
	var imageIdInput = document.getElementById('fas-image-id');
	var imagePreview = document.getElementById('fas-image-preview');
	var imageThumb = document.getElementById('fas-image-thumb');
	var imageName = document.getElementById('fas-image-name');
	var imagePick = document.getElementById('fas-image-pick');
	var imageRemove = document.getElementById('fas-image-remove');
	var typeSelect = document.getElementById('fas-type');
	var sourceInput = document.getElementById('fas-source');
	var keywordInput = document.getElementById('fas-keyword');
	var secondaryInput = document.getElementById('fas-secondary');
	var angleInput = document.getElementById('fas-angle');
	var languageSelect = document.getElementById('fas-language');
	var lengthSelect = document.getElementById('fas-length');
	var generateButton = document.getElementById('fas-generate');
	var cancelButton = document.getElementById('fas-cancel');
	var retryButton = document.getElementById('fas-retry');
	var status = document.getElementById('fas-generate-status');
	var resultBox = document.getElementById('fas-result');
	var againButton = document.getElementById('fas-again');

	var costLine = document.getElementById('fas-cost');

	var controller = null;
	var timer = null;
	var startedAt = 0;
	var pending = null;
	var busy = false;
	var lastCost = null;

	function modelLabel(provider, model) {
		var providers = cfg.providers || [];
		for (var i = 0; i < providers.length; i++) {
			var models = providers[i].id === provider ? (providers[i].models || []) : [];
			for (var j = 0; j < models.length; j++) {
				if (models[j].id === model) {
					return models[j].label;
				}
			}
		}
		return model;
	}

	/**
	 * Indicative cost of the next article, for the chosen model and length.
	 */
	function updateCost() {
		if (!costLine || !cfg.Cost) {
			return;
		}
		var connection = cfg.getConnection();
		if (!connection.model) {
			costLine.textContent = '';
			return;
		}
		var range = cfg.Cost.estimate(connection.provider, connection.model, lengthSelect.value, sourceInput.value.trim().length);
		var label = modelLabel(connection.provider, connection.model);
		if (!range) {
			costLine.textContent = i18n.costUnknown || '';
		} else if (range.high < 0.01) {
			costLine.textContent = (i18n.costTiny || '').replace('%1$s', label).replace('%2$s', cfg.Cost.format(0.01));
		} else {
			costLine.textContent = (i18n.costEstimate || '').replace('%1$s', label).replace('%2$s', cfg.Cost.format(range.low)).replace('%3$s', cfg.Cost.format(range.high));
		}
	}

	function show(message, type) {
		status.textContent = message;
		status.className = 'fas-status' + (type ? ' fas-status--' + type : '');
	}

	function guard(event) {
		event.preventDefault();
		event.returnValue = '';
	}

	function updateGuard() {
		if (busy || pending) {
			window.addEventListener('beforeunload', guard);
		} else {
			window.removeEventListener('beforeunload', guard);
		}
	}

	function setBusy(value) {
		busy = value;
		generateButton.disabled = value;
		cancelButton.hidden = !(value && controller);
		updateGuard();
	}

	function stopTimer() {
		if (timer) {
			window.clearInterval(timer);
			timer = null;
		}
	}

	function startTimer() {
		startedAt = Date.now();
		show((i18n.generating || '').replace('%s', '0'), '');
		timer = window.setInterval(function () {
			var seconds = Math.round((Date.now() - startedAt) / 1000);
			show((i18n.generating || '').replace('%s', seconds), '');
		}, 1000);
	}

	function showError(error) {
		var message = cfg.errorMessage(error);
		if (error && error.detail && error.status && error.status !== 401 && !(cfg.isGeminiBusy && cfg.isGeminiBusy(error))) {
			message += ' (' + String(error.detail).slice(0, 300) + ')';
		}
		show(message, 'error');
	}

	function setImage(attachment) {
		if (!attachment) {
			imageIdInput.value = '0';
			imagePreview.hidden = true;
			imageRemove.hidden = true;
			imageThumb.removeAttribute('src');
			imageName.textContent = '';
			return;
		}
		var sizes = attachment.sizes || {};
		var thumb = sizes.medium || sizes.thumbnail || sizes.full || {};
		imageIdInput.value = String(attachment.id);
		imageThumb.setAttribute('src', thumb.url || attachment.url);
		imageName.textContent = attachment.title || attachment.filename || '';
		imagePreview.hidden = false;
		imageRemove.hidden = false;
	}

	var mediaFrame = null;
	imagePick.addEventListener('click', function () {
		if (!window.wp || !window.wp.media) {
			show(i18n.mediaMissing, 'error');
			return;
		}
		if (!mediaFrame) {
			mediaFrame = window.wp.media({
				title: i18n.imageTitle,
				button: { text: i18n.imageUse },
				library: { type: 'image' },
				multiple: false
			});
			mediaFrame.on('select', function () {
				var attachment = mediaFrame.state().get('selection').first().toJSON();
				if (!(attachment.width && attachment.height && attachment.width > attachment.height)) {
					show(i18n.imageLandscape, 'error');
					return;
				}
				show('', '');
				setImage(attachment);
			});
		}
		mediaFrame.open();
	});

	imageRemove.addEventListener('click', function () {
		setImage(null);
	});

	function normalize(article, language, elementor, chosenCategory, imageId) {
		var categoryId = parseInt(article.category_id, 10);
		return {
			elementor: elementor,
			featured_image_id: imageId,
			title: String(article.title || ''),
			slug: String(article.slug || ''),
			seo_title: String(article.seo_title || ''),
			meta_description: String(article.meta_description || ''),
			focus_keyword: String(article.focus_keyword || ''),
			category_id: chosenCategory || (isNaN(categoryId) ? 0 : categoryId),
			content_html: String(article.content_html || ''),
			language: language
		};
	}

	function setText(id, value) {
		document.getElementById(id).textContent = value || '-';
	}

	function showResult(result) {
		pending = null;
		setBusy(false);
		retryButton.hidden = true;

		setText('fas-r-title', result.title);
		setText('fas-r-slug', result.slug);
		setText('fas-r-seo-title', result.seo_title);
		setText('fas-r-meta', result.meta_description);
		setText('fas-r-category', result.category);
		setText('fas-r-image', result.image_set ? i18n.imageSet : (result.image_error || i18n.imageNone));
		setText('fas-r-language', (data.languages && data.languages[result.language]) || result.language);
		var plugins = result.seo_plugins || [];
		setText('fas-r-seo-plugin', plugins.length ? (i18n.seoSent || '').replace('%s', plugins.join(', ')) : i18n.seoNone);
		if (document.getElementById('fas-r-cost')) {
			setText('fas-r-cost', lastCost === null ? i18n.costNone : (i18n.costActual || '').replace('%s', cfg.Cost.format(Math.max(lastCost, 0.01))));
		}
		document.getElementById('fas-r-edit').setAttribute('href', result.edit_url);
		var linksButton = document.getElementById('fas-r-links');
		if (linksButton) {
			linksButton.setAttribute('href', result.edit_url + '#flow-assistant-seo-links');
		}
		var elementorLink = document.getElementById('fas-r-elementor');
		if (result.elementor_url) {
			elementorLink.setAttribute('href', result.elementor_url);
			elementorLink.hidden = false;
		} else {
			elementorLink.hidden = true;
		}

		resultBox.hidden = false;
		show(i18n.done, 'ok');
	}

	function save() {
		show(i18n.saving, '');

		return window.fetch(cfg.rest.url, {
			method: 'POST',
			credentials: 'same-origin',
			headers: {
				'Content-Type': 'application/json',
				'X-WP-Nonce': cfg.rest.nonce
			},
			body: JSON.stringify(pending)
		}).then(function (response) {
			return response.json().catch(function () {
				return {};
			}).then(function (json) {
				if (!response.ok) {
					var error = new Error('save');
					error.saveMessage = json.message || '';
					throw error;
				}
				return json;
			});
		}).then(showResult, function (error) {
			setBusy(false);
			retryButton.hidden = false;
			show((i18n.saveError || '').replace('%s', error.saveMessage || error.message), 'error');
		});
	}

	form.addEventListener('submit', function (event) {
		event.preventDefault();

		var keyword = keywordInput.value.trim();
		if (!keyword) {
			show(i18n.needKeyword, 'error');
			return;
		}

		var type = typeSelect.value;
		var source = sourceInput.value.trim();
		if (type === 'news' && source.length < 300) {
			show(i18n.needSource, 'error');
			return;
		}
		cfg.KeyStore.setPref('type', type);

		var connection = cfg.getConnection();
		var adapter = cfg.adapters && cfg.adapters[connection.provider];
		if (!connection.key) {
			show(i18n.needKey, 'error');
			return;
		}
		if (!connection.model) {
			show(i18n.needModel, 'error');
			return;
		}
		if (cfg.modelMatches && !cfg.modelMatches(connection.provider, connection.model)) {
			show(cfg.modelMismatchMessage(connection.provider), 'error');
			return;
		}
		if (!adapter || !adapter.generateArticle) {
			show((i18n.unexpected || '').replace('%s', connection.provider), 'error');
			return;
		}

		resultBox.hidden = true;
		retryButton.hidden = true;
		pending = null;

		var language = languageSelect.value;
		var chosenCategory = categorySelect ? parseInt(categorySelect.value, 10) || 0 : 0;
		var imageId = parseInt(imageIdInput.value, 10) || 0;
		var useElementor = !!(elementorCheckbox && elementorCheckbox.checked);
		if (elementorCheckbox) {
			cfg.KeyStore.setPref('elementor', useElementor ? '1' : '0');
		}
		var prompt = cfg.Prompt.build({
			type: type,
			source: source,
			keyword: keyword,
			secondary: secondaryInput.value.trim(),
			angle: angleInput.value.trim(),
			language: language,
			length: lengthSelect.value,
			tone: data.tone || '',
			categories: chosenCategory ? [] : (data.categories || []),
			categoryFixed: chosenCategory > 0
		});

		controller = typeof window.AbortController === 'function' ? new window.AbortController() : null;
		setBusy(true);
		startTimer();

		var signal = controller ? controller.signal : undefined;
		cfg.Retry.run(function () {
			return adapter.generateArticle(connection.key, connection.model, prompt, { signal: signal });
		}, function (error, seconds) {
			stopTimer();
			show((i18n.retrying || '').replace('%1$s', error.status).replace('%2$s', seconds), '');
		}, function () {
			startTimer();
		}, signal).then(function (article) {
			stopTimer();
			lastCost = cfg.Cost ? cfg.Cost.actual(connection.provider, connection.model, article._usage) : null;
			pending = normalize(article, language, useElementor, chosenCategory, imageId);
			updateGuard();
			return save();
		}, function (error) {
			stopTimer();
			setBusy(false);
			showError(error);
		});
	});

	cancelButton.addEventListener('click', function () {
		if (controller) {
			controller.abort();
		}
	});

	retryButton.addEventListener('click', function () {
		if (!pending) {
			return;
		}
		retryButton.hidden = true;
		setBusy(true);
		save();
	});

	againButton.addEventListener('click', function () {
		resultBox.hidden = true;
		show('', '');
		keywordInput.value = '';
		secondaryInput.value = '';
		angleInput.value = '';
		sourceInput.value = '';
		setImage(null);
		if (categorySelect) {
			categorySelect.value = '0';
		}
		keywordInput.focus();
	});

	if (cfg.KeyStore.getPref('type') === 'news') {
		typeSelect.value = 'news';
	}
	if (elementorCheckbox && cfg.KeyStore.getPref('elementor') === '0') {
		elementorCheckbox.checked = false;
	}

	// The model is chosen in the AI connection panel: the estimate follows any change on the page.
	['change', 'input', 'click'].forEach(function (name) {
		document.addEventListener(name, function () {
			window.setTimeout(updateCost, 0);
		});
	});
	updateCost();
})(window, document);
