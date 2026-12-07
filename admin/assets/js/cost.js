/**
 * Indicative cost of an article, from the approximate public prices of the
 * models (US dollars per million tokens). The provider bills the user's own
 * account: its invoice is the reference.
 */
(function (window) {
	'use strict';

	var cfg = window.FlowAssistantSEO = window.FlowAssistantSEO || {};

	var WORDS = { short: 700, medium: 1100, long: 1600 };

	// Instructions sent with every article, in tokens.
	var BASE_INPUT = 2600;
	// Tokens per word of the article, with the HTML tags and the other fields of the answer.
	var TOKENS_PER_WORD = 1.7;
	var ANSWER_OVERHEAD = 300;
	// Recent models may think before writing, which is billed as output.
	var THINKING_FACTOR = 2.5;

	function price(provider, model) {
		var providers = cfg.providers || [];
		for (var i = 0; i < providers.length; i++) {
			if (providers[i].id !== provider) {
				continue;
			}
			var models = providers[i].models || [];
			for (var j = 0; j < models.length; j++) {
				var p = models[j].price;
				if (models[j].id === model && p && p.length === 2) {
					return { input: Number(p[0]) / 1e6, output: Number(p[1]) / 1e6 };
				}
			}
		}
		return null;
	}

	function estimate(provider, model, length, sourceChars) {
		var p = price(provider, model);
		if (!p) {
			return null;
		}
		var input = BASE_INPUT + Math.round((sourceChars || 0) / 3.5);
		var output = (WORDS[length] || WORDS.medium) * TOKENS_PER_WORD + ANSWER_OVERHEAD;
		return {
			low: input * p.input + output * p.output,
			high: input * p.input + output * THINKING_FACTOR * p.output
		};
	}

	function actual(provider, model, usage) {
		var p = price(provider, model);
		if (!p || !usage || !(usage.input || usage.output)) {
			return null;
		}
		return (usage.input || 0) * p.input + (usage.output || 0) * p.output;
	}

	function format(amount) {
		var locale = (window.document && window.document.documentElement.lang) || 'en';
		var options = { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 };
		try {
			return new window.Intl.NumberFormat(locale, options).format(amount);
		} catch (e) {
			return '$' + amount.toFixed(2);
		}
	}

	cfg.Cost = { price: price, estimate: estimate, actual: actual, format: format };
})(window);
