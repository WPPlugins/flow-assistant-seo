/**
 * Keeps the API key and the user's choices in this browser only.
 * The key is never sent to the WordPress server.
 */
(function (window) {
	'use strict';

	var cfg = window.FlowAssistantSEO = window.FlowAssistantSEO || {};
	var prefix = 'flowAssistantSeo:' + (cfg.userId || 0) + ':';

	function read(store, name) {
		try {
			return window[store].getItem(prefix + name) || '';
		} catch (e) {
			return '';
		}
	}

	function write(store, name, value) {
		try {
			window[store].setItem(prefix + name, value);
			return true;
		} catch (e) {
			return false;
		}
	}

	function remove(store, name) {
		try {
			window[store].removeItem(prefix + name);
		} catch (e) {
			// Storage unavailable: nothing to remove.
		}
	}

	cfg.KeyStore = {
		getKey: function (provider) {
			return read('sessionStorage', 'key:' + provider) || read('localStorage', 'key:' + provider);
		},

		isSessionOnly: function (provider) {
			return read('sessionStorage', 'key:' + provider) !== '';
		},

		setKey: function (provider, key, sessionOnly) {
			remove('sessionStorage', 'key:' + provider);
			remove('localStorage', 'key:' + provider);
			return write(sessionOnly ? 'sessionStorage' : 'localStorage', 'key:' + provider, key);
		},

		clearKey: function (provider) {
			remove('sessionStorage', 'key:' + provider);
			remove('localStorage', 'key:' + provider);
		},

		getPref: function (name) {
			return read('localStorage', 'pref:' + name);
		},

		setPref: function (name, value) {
			return write('localStorage', 'pref:' + name, value);
		}
	};
})(window);
