/**
 * Claude (Anthropic) adapter. Calls go straight from the browser to Anthropic.
 */
(function (window) {
	'use strict';

	var cfg = window.FlowAssistantSEO = window.FlowAssistantSEO || {};
	cfg.adapters = cfg.adapters || {};

	var BASE = 'https://api.anthropic.com/v1';

	function headers(key, json) {
		var result = {
			'x-api-key': key,
			'anthropic-version': '2023-06-01',
			'anthropic-dangerous-direct-browser-access': 'true'
		};
		if (json) {
			result['content-type'] = 'application/json';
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

	cfg.adapters.anthropic = {
		/**
		 * Lists the models available with this key. Free of charge, and a
		 * valid answer proves that the key works.
		 */
		listModels: function (key) {
			return window.fetch(BASE + '/models?limit=100', {
				method: 'GET',
				headers: headers(key, false)
			}).then(function (response) {
				return response.ok ? response.json() : fail(response);
			}).then(function (json) {
				return (json.data || []).map(function (model) {
					return { id: model.id, label: model.display_name || model.id };
				});
			});
		},

		/**
		 * Asks Claude for an article. The answer is forced into the structure
		 * described by prompt.schema through a tool call.
		 */
		generateArticle: function (key, model, prompt, options) {
			var body = {
				model: model,
				max_tokens: prompt.maxTokens,
				system: prompt.system,
				messages: [{ role: 'user', content: prompt.user }],
				tools: [{
					name: tool(prompt).name,
					description: tool(prompt).description,
					input_schema: prompt.schema
				}],
				tool_choice: { type: 'tool', name: tool(prompt).name }
			};

			return window.fetch(BASE + '/messages', {
				method: 'POST',
				headers: headers(key, true),
				body: JSON.stringify(body),
				signal: options && options.signal
			}).then(function (response) {
				return response.ok ? response.json() : fail(response);
			}).then(function (json) {
				if (json.stop_reason === 'max_tokens') {
					throw problem('truncated');
				}
				var blocks = json.content || [];
				for (var i = 0; i < blocks.length; i++) {
					var input = blocks[i].input;
					if (blocks[i].type === 'tool_use' && accepted(prompt, input)) {
						return withUsage(input, json.usage && json.usage.input_tokens, json.usage && json.usage.output_tokens);
					}
				}
				throw problem('noresult');
			});
		}
	};
})(window);
