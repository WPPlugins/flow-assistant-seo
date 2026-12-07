/**
 * Tries again when an AI provider is busy (temporary errors 502, 503, 504, 529).
 * A failed request is not billed, so trying again costs nothing.
 */
(function (window) {
	'use strict';

	var cfg = window.FlowAssistantSEO = window.FlowAssistantSEO || {};

	function isBusy(error) {
		var status = error && error.status;
		return status === 502 || status === 503 || status === 504 || status === 529;
	}

	function wait(milliseconds, signal) {
		return new Promise(function (resolve, reject) {
			var timer = window.setTimeout(resolve, milliseconds);
			if (signal) {
				signal.addEventListener('abort', function () {
					window.clearTimeout(timer);
					var error = new Error('abort');
					error.name = 'AbortError';
					reject(error);
				});
			}
		});
	}

	cfg.Retry = {
		delays: [4000, 10000, 20000],

		/**
		 * Runs the task. If the provider is busy, waits then tries again.
		 * onWait(error, seconds) is called before each wait, onResume() after it.
		 */
		run: function (task, onWait, onResume, signal) {
			var delays = cfg.Retry.delays;

			function attempt(index) {
				return task().catch(function (error) {
					if (!isBusy(error) || index >= delays.length || (signal && signal.aborted)) {
						throw error;
					}
					if (onWait) {
						onWait(error, Math.round(delays[index] / 1000));
					}
					return wait(delays[index], signal).then(function () {
						if (onResume) {
							onResume();
						}
						return attempt(index + 1);
					});
				});
			}

			return attempt(0);
		}
	};
})(window);
