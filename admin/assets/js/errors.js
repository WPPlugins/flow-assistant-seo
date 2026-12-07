/**
 * Messages shown when a call to an AI provider fails. Shared by the
 * generator and the SEO box of the post edit screen.
 */
(function (window) {
	'use strict';

	var cfg = window.FlowAssistantSEO = window.FlowAssistantSEO || {};

	/**
	 * Gemini still busy after the new attempts: the recent models are often
	 * overloaded at Google, so the message suggests a model that answers.
	 */
	function isGeminiBusy(error, provider) {
		var code = error && error.status;
		return provider === 'gemini' && (code === 502 || code === 503 || code === 504 || code === 529);
	}

	function message(error, provider) {
		var i18n = cfg.i18n || {};
		if (error && error.name === 'AbortError') {
			return i18n.cancelled;
		}
		if (error && error.code === 'truncated') {
			return i18n.truncated;
		}
		if (error && error.code === 'noresult') {
			return i18n.noResult;
		}
		var code = error && error.status;
		if (code === 401) {
			return i18n.invalidKey;
		}
		if (code === 403) {
			return i18n.forbidden;
		}
		if (code === 429) {
			return /free_tier/i.test(String((error && error.detail) || '')) ? i18n.freeTier : i18n.rateLimit;
		}
		if (code === 404) {
			return i18n.modelNotFound;
		}
		if (isGeminiBusy(error, provider)) {
			return (i18n.geminiBusy || '').replace('%s', code);
		}
		if (code >= 500) {
			return (i18n.serverError || '').replace('%s', code);
		}
		if (code) {
			return (i18n.unexpected || '').replace('%s', code);
		}
		return i18n.network;
	}

	cfg.Errors = {
		message: message,
		isGeminiBusy: isGeminiBusy
	};
})(window);
