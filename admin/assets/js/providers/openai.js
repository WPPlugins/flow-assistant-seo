/**
 * OpenAI adapter. Calls go straight from the browser to OpenAI.
 */
(function (window) {
	'use strict';

	var cfg = window.FlowAssistantSEO = window.FlowAssistantSEO || {};
	cfg.adapters = cfg.adapters || {};

	var BASE = 'https://api.openai.com/v1';

	function headers(key, json) {
		var result = { 'Authorization': 'Bearer ' + key };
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
			throw error;
		});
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

	cfg.adapters.openai = {
		/**
		 * Lists the chat models available with this key. A valid answer proves that the key works.
		 */
		listModels: function (key) {
			return window.fetch(BASE + '/models', {
				method: 'GET',
				headers: headers(key, false)
			}).then(function (response) {
				return response.ok ? response.json() : fail(response);
			}).then(function (json) {
				return (json.data || []).filter(function (model) {
					return /^(gpt|o\d|chatgpt)/i.test(model.id);
				}).map(function (model) {
					return { id: model.id, label: model.id };
				}).sort(function (a, b) {
					return a.id < b.id ? -1 : 1;
				});
			});
		},

		/**
		 * Asks OpenAI for an article with the Responses API (the only one that
		 * accepts function tools with the recent reasoning models). The answer
		 * is forced into the structure described by prompt.schema through a
		 * function call.
		 */
		generateArticle: function (key, model, prompt, options) {
			var body = {
				model: model,
				instructions: prompt.system + '\n\n' + tool(prompt).instruction,
				input: prompt.user,
				// Reasoning models spend part of this budget on thinking.
				max_output_tokens: prompt.maxTokens * 2,
				tools: [{
					type: 'function',
					name: tool(prompt).name,
					description: tool(prompt).description,
					parameters: prompt.schema,
					strict: false
				}],
				tool_choice: { type: 'function', name: tool(prompt).name }
			};
			if (/^(gpt-5|gpt-6|o\d)/i.test(model)) {
				body.reasoning = { effort: 'low' };
			}

			function send() {
				return window.fetch(BASE + '/responses', {
					method: 'POST',
					headers: headers(key, true),
					body: JSON.stringify(body),
					signal: options && options.signal
				}).then(function (response) {
					return response.ok ? response.json() : fail(response);
				});
			}

			// If the model refuses an optional setting, try again without it.
			function attempt(tries) {
				return send().catch(function (error) {
					var detail = String((error && error.detail) || '');
					if (tries > 0 && error && error.status === 400) {
						if (body.reasoning && /reasoning/i.test(detail)) {
							delete body.reasoning;
							return attempt(tries - 1);
						}
						if (body.tool_choice !== 'auto' && /tool_choice/i.test(detail)) {
							body.tool_choice = 'auto';
							return attempt(tries - 1);
						}
					}
					throw error;
				});
			}

			return attempt(2).then(function (json) {
				if (json.status === 'incomplete') {
					throw problem('truncated');
				}
				var items = json.output || [];
				for (var i = 0; i < items.length; i++) {
					if (items[i].type !== 'function_call') {
						continue;
					}
					var input = null;
					try {
						input = JSON.parse(items[i].arguments);
					} catch (e) {
						continue;
					}
					if (accepted(prompt, input)) {
						return withUsage(input, json.usage && json.usage.input_tokens, json.usage && json.usage.output_tokens);
					}
				}
				throw problem('noresult');
			});
		}
	};
})(window);
