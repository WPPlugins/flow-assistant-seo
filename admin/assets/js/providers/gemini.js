/**
 * Gemini (Google) adapter. Calls go straight from the browser to Google.
 */
(function (window) {
	'use strict';

	var cfg = window.FlowAssistantSEO = window.FlowAssistantSEO || {};
	cfg.adapters = cfg.adapters || {};

	var BASE = 'https://generativelanguage.googleapis.com/v1beta';

	function headers(key, json) {
		var result = { 'x-goog-api-key': key };
		if (json) {
			result['Content-Type'] = 'application/json';
		}
		return result;
	}

	function fail(response) {
		return response.text().then(function (text) {
			var error = new Error('http');
			error.status = response.status;
			error.detail = '';
			try {
				error.detail = JSON.parse(text).error.message || '';
			} catch (e) {
				// The body is not JSON: no detail available.
			}
			// Google answers 400, not 401, when the key is wrong.
			if (response.status === 400 && /API key not valid|API_KEY_INVALID/i.test(text)) {
				error.status = 401;
			}
			throw error;
		});
	}

	/**
	 * Gemini expects the JSON schema types in capital letters (OBJECT, STRING...).
	 */
	function toGeminiSchema(schema) {
		if (Array.isArray(schema)) {
			return schema.map(toGeminiSchema);
		}
		if (schema && typeof schema === 'object') {
			var copy = {};
			Object.keys(schema).forEach(function (key) {
				copy[key] = key === 'type' && typeof schema[key] === 'string' ? schema[key].toUpperCase() : toGeminiSchema(schema[key]);
			});
			return copy;
		}
		return schema;
	}

	function problem(code) {
		var error = new Error(code);
		error.code = code;
		return error;
	}

	/**
	 * The tool the answer is forced into: by default the article of the
	 * generator, or another one described by the prompt (tool, accept).
	 */
	function tool(prompt) {
		return prompt.tool || {
			name: 'submit_article',
			description: 'Submit the finished article.',
			instruction: 'Return the finished article by calling the submit_article function.'
		};
	}

	/**
	 * Tokens billed for this answer, kept on the result (not sent to WordPress)
	 * for the indicative cost.
	 */
	function withUsage(input, inputTokens, outputTokens) {
		try {
			Object.defineProperty(input, '_usage', { value: { input: inputTokens || 0, output: outputTokens || 0 }, enumerable: false, configurable: true });
		} catch (e) {
			// The result cannot be extended: no cost shown.
		}
		return input;
	}

	function accepted(prompt, input) {
		return prompt.accept ? prompt.accept(input) : !!(input && input.title && input.content_html);
	}

	cfg.adapters.gemini = {
		/**
		 * Lists the Gemini models available with this key. A valid answer proves that the key works.
		 */
		listModels: function (key) {
			return window.fetch(BASE + '/models?pageSize=100', {
				method: 'GET',
				headers: headers(key, false)
			}).then(function (response) {
				return response.ok ? response.json() : fail(response);
			}).then(function (json) {
				return (json.models || []).filter(function (model) {
					return /gemini/i.test(model.name) && (model.supportedGenerationMethods || []).indexOf('generateContent') !== -1;
				}).map(function (model) {
					var id = model.name.replace(/^models\//, '');
					return { id: id, label: model.displayName || id };
				});
			});
		},

		/**
		 * Asks Gemini for an article. The answer is forced into the structure
		 * described by prompt.schema through a function call.
		 */
		generateArticle: function (key, model, prompt, options) {
			var body = {
				systemInstruction: { parts: [{ text: prompt.system }] },
				contents: [{ role: 'user', parts: [{ text: prompt.user }] }],
				tools: [{
					functionDeclarations: [{
						name: tool(prompt).name,
						description: tool(prompt).description,
						parameters: toGeminiSchema(prompt.schema)
					}]
				}],
				toolConfig: {
					functionCallingConfig: { mode: 'ANY', allowedFunctionNames: [tool(prompt).name] }
				},
				// Thinking models spend part of this budget on thinking.
				generationConfig: { maxOutputTokens: prompt.maxTokens * 2 }
			};

			return window.fetch(BASE + '/models/' + encodeURIComponent(model) + ':generateContent', {
				method: 'POST',
				headers: headers(key, true),
				body: JSON.stringify(body),
				signal: options && options.signal
			}).then(function (response) {
				return response.ok ? response.json() : fail(response);
			}).then(function (json) {
				var candidate = (json.candidates || [])[0] || {};
				if (candidate.finishReason === 'MAX_TOKENS') {
					throw problem('truncated');
				}
				var parts = (candidate.content && candidate.content.parts) || [];
				for (var i = 0; i < parts.length; i++) {
					var args = parts[i].functionCall && parts[i].functionCall.args;
					if (accepted(prompt, args)) {
						var meta = json.usageMetadata || {};
						return withUsage(args, meta.promptTokenCount, (meta.candidatesTokenCount || 0) + (meta.thoughtsTokenCount || 0));
					}
				}
				throw problem('noresult');
			});
		}
	};
})(window);
