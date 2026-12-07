/**
 * Flow Assistant SEO box on the post edit screen: SEO fields saved and sent
 * to the SEO plugin, "Copy" buttons and character counters. The Pro modules
 * add the proposal by the AI and the keyword checks (window.FlowAssistantSEOBoxApi).
 */
(function (window, document) {
	'use strict';

	var i18n = window.FlowAssistantSEOBox || {};
	var FIELDS = { keyword: 'fas-box-keyword', seo_title: 'fas-box-title', description: 'fas-box-description' };

	function field(name) {
		return document.getElementById(FIELDS[name]);
	}

	function show(message, type, link) {
		var status = document.getElementById('fas-box-status');
		if (!status) {
			return;
		}
		status.textContent = message;
		status.className = 'fas-status' + (type ? ' fas-status--' + type : '');
		if (link) {
			var anchor = document.createElement('a');
			anchor.href = link.url;
			anchor.textContent = link.text;
			status.appendChild(document.createTextNode(' '));
			status.appendChild(anchor);
		}
	}

	function fallbackCopy(textarea) {
		textarea.focus();
		textarea.select();
		try {
			return document.execCommand('copy');
		} catch (e) {
			return false;
		}
	}

	function updateCount(textarea) {
		var counter = document.querySelector('.fas-count[data-for="' + textarea.id + '"]');
		var max = parseInt(textarea.getAttribute('data-max'), 10);
		if (counter && max) {
			var length = textarea.value.length;
			counter.textContent = (i18n.count || '').replace('%1$d', length).replace('%2$d', max);
			counter.classList.toggle('fas-count--over', length > max);
		}
	}

	Object.keys(FIELDS).forEach(function (name) {
		var textarea = field(name);
		if (textarea) {
			textarea.addEventListener('input', function () {
				updateCount(textarea);
			});
		}
	});

	var busy = false;
	var applyButton = document.getElementById('fas-apply');

	function setBusy(value) {
		busy = value;
		['fas-propose', 'fas-apply'].forEach(function (id) {
			var button = document.getElementById(id);
			if (button) {
				button.disabled = value;
			}
		});
	}

	window.FlowAssistantSEOBoxApi = {
		fields: FIELDS,
		field: field,
		show: show,
		updateCount: updateCount,
		setBusy: setBusy,
		isBusy: function () {
			return busy;
		}
	};

	if (applyButton) {
		applyButton.addEventListener('click', function () {
			if (busy) {
				return;
			}
			setBusy(true);
			show(i18n.sending, '');

			window.fetch(i18n.url, {
				method: 'POST',
				credentials: 'same-origin',
				headers: { 'X-WP-Nonce': i18n.nonce, 'Content-Type': 'application/json' },
				body: JSON.stringify({
					keyword: field('keyword').value,
					seo_title: field('seo_title').value,
					description: field('description').value
				})
			}).then(function (response) {
				return response.json().catch(function () {
					return {};
				}).then(function (json) {
					if (!response.ok) {
						var error = new Error('apply');
						error.serverMessage = json.message || '';
						throw error;
					}
					return json;
				});
			}).then(function (json) {
				var plugins = json.plugins || [];
				var alt = json.image_alt ? ' ' + i18n.altFilled : '';
				if (!plugins.length) {
					show(i18n.savedOnly + alt, 'ok');
					setBusy(false);
					return;
				}
				// The SEO plugin keeps the old values in this open screen: reload so that
				// it shows the new ones and does not save the old ones again.
				show((i18n.applied || '').replace('%s', plugins.join(', ')) + alt, 'ok');
				window.setTimeout(function () {
					window.location.reload();
				}, 1500);
			}, function (error) {
				show(error.serverMessage || i18n.applyFailed, 'error');
				setBusy(false);
			});
		});
	}

	document.addEventListener('click', function (event) {
		var button = event.target.closest ? event.target.closest('.fas-copy') : null;
		if (!button) {
			return;
		}
		var target = document.getElementById(button.getAttribute('data-target'));
		if (!target) {
			return;
		}

		var done = function () {
			show(i18n.copied, 'ok');
		};
		var failed = function () {
			show(i18n.copyFailed, 'error');
		};

		if (window.navigator.clipboard && window.navigator.clipboard.writeText) {
			window.navigator.clipboard.writeText(target.value).then(done, function () {
				fallbackCopy(target) ? done() : failed();
			});
		} else {
			fallbackCopy(target) ? done() : failed();
		}
	});
})(window, document);
