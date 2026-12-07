=== Flow Assistant SEO – AI Blog Writer & SEO Content Generator for Elementor, Block Editor & Classic Editor with OpenAI, Claude & Gemini ===
Contributors: emmanuelpreizal
Tags: seo, ai, content generator, ai writer, openai
Requires at least: 5.8
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.3.2
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

AI article writer for WordPress: complete SEO drafts with SEO title, meta description and FAQ, using your own Claude, OpenAI or Gemini API key.

== Description ==

**Flow Assistant SEO is a WordPress AI writer and SEO article generator.** Type a keyword, add the angle of your article, and this AI blog writer creates a complete, SEO-ready draft in your WordPress site: title, introduction, headings, FAQ, slug, SEO title, meta description, category and featured image.

You use your own API key from Claude (Anthropic), OpenAI or Gemini (Google). No subscription to an AI platform, no credits to buy: each article is billed by your AI provider, usually a few cents. Your key stays in your browser.

Nothing is ever published automatically. Every article is created as a draft, so you can review it, add your own experience and check the facts before publishing.

= Why Flow Assistant SEO? =

* **An AI SEO writer, not just a text generator**: the AI writes the article and prepares the SEO fields that matter (focus keyword, SEO title, meta description, slug).
* **Your style, every time**: save your tone, audience and instructions once (up to 1,000 characters). Every article follows them.
* **Your experience at the centre**: the "Angle of this article" field (up to 1,000 characters) lets you add your own examples and key points. The AI builds the article around them, with concrete examples and nuances instead of generic sentences.
* **You stay in control of costs**: the generator shows the estimated cost of the article before writing it, then the real cost calculated from the tokens used.
* **Privacy first**: your API key is stored only in your browser, never on your server and never sent to the plugin author.

= Features of the free version =

* **SEO content generator**: a complete draft from a keyword, with title, introduction, headings, FAQ, slug, SEO title, meta description, category and featured image.
* **Two article types**: SEO guide, or news analysis written in the AI's own words from a source text.
* **Three AI providers**: Claude (Anthropic), OpenAI or Gemini (Google), with the model of your choice. A direct link helps you create your API key.
* **SEO fields ready to copy**: the focus keyword, SEO title and meta description appear in the plugin box of the article, with "Copy" buttons for Yoast SEO, Rank Math, SEOPress, All in One SEO or any other SEO plugin.
* **FAQ that opens with a click** (optional): readers click a question to see the answer.
* **Works with your editor**: Gutenberg (block editor), classic editor, WPBakery and Elementor. With Elementor, articles are built with Heading and Text Editor widgets and can reuse the design of a model page.
* **Four languages**: articles in English, French, Portuguese or Spanish, whatever the language of your dashboard.

= Pro version =

The Pro version adds:

* **Automatic filling of Yoast SEO, Rank Math and SEOPress**: the focus keyword, SEO title and meta description are written directly into your SEO plugin.
* **SEO content optimization of existing articles**: on any article, the AI proposes a focus keyword, SEO title and meta description, with keyword checks (introduction, number of uses, subheadings).
* **Internal linking**: suggestions to your other articles of the same category and language, spread over the article and inserted in one click, also inside Elementor.

Planned for the next Pro versions (indicative list, the order depends on user feedback):

* **Rewriting of existing articles**, with a before / after view.
* **AI-generated featured image**, with alt text filled in automatically.
* **Bulk generation** from a list of keywords, with scheduling.
* **Style profiles**: several saved tones and instructions, to choose for each article.
* **Full support for All in One SEO.**
* **Connection with n8n and Make** to send articles written by your automations.

More information and Pro version: https://aiflowia.com/flow-assistant-seo/

= Who is it for? =

* **Bloggers and small businesses** who want to publish useful articles regularly without spending hours on each SEO field.
* **Consultants and agencies** who write content for several WordPress sites.
* **Elementor users** who want AI articles that keep the design of their site.

= Support =

Questions, help and new versions: https://aiflowia.com/flow-assistant-seo/

Support by e-mail: help@aiflowia.com (never send your API key or your passwords).

= Languages =

The interface is available in English, French (fr_FR, fr_BE, fr_CA, fr_CH), Portuguese (pt_PT, pt_PT_ao90) and Spanish (es_ES). Articles can be written in English, French, Portuguese or Spanish, whatever the language of the interface.

= Your API key stays in your browser =

The key is stored only in your browser. It is never sent to your website's server or to the plugin author.

= External services =

This plugin sends requests directly from your browser to the AI provider you choose:

* Anthropic (Claude): https://api.anthropic.com - terms: https://www.anthropic.com/legal/commercial-terms - privacy: https://www.anthropic.com/legal/privacy
* OpenAI: https://api.openai.com - terms: https://openai.com/policies/terms-of-use - privacy: https://openai.com/policies/privacy-policy
* Google Gemini: https://generativelanguage.googleapis.com - terms: https://ai.google.dev/gemini-api/terms - privacy: https://policies.google.com/privacy

Data sent: your API key (to authenticate), and when you generate an article, the keywords, angle, source text (if any), tone instructions and category names of your site. In the Pro version, when you click "Propose with AI" on the edit screen of an article, the title and text of this article (last saved version), its language and the tone instructions. Nothing is sent until you click "Test connection" or "Generate a draft".

Licences, payments and updates of the Pro version: Freemius (https://freemius.com - terms: https://freemius.com/terms/ - privacy: https://freemius.com/privacy/). Nothing is sent to Freemius until an administrator connects the site from the Account page of the plugin or activates a Pro licence. Then the site address, the administrator's name and e-mail address and technical information (WordPress, PHP and plugin versions, site language) are sent; the list of plugins and themes only if the administrator allows it.

== Installation ==

= From your WordPress dashboard =

1. Go to **Plugins > Add New Plugin**.
2. Search for **Flow Assistant SEO**.
3. Click **Install Now**, then **Activate**.

= Manual installation =

1. Download the plugin zip file.
2. Go to **Plugins > Add New Plugin > Upload Plugin**, choose the zip file and click **Install Now**.
3. Click **Activate**.

= First steps =

1. Open the new **Flow Assistant SEO** menu in the left bar, then **Settings**. Set your tone, audience and instructions: they are used for every article.
2. Open **Flow Assistant SEO > Generate an article**.
3. Choose your AI provider (Claude, OpenAI or Gemini). No API key yet? Click the link under the key field to create one on your provider's site.
4. Paste your API key and click **Test connection**.
5. Enter a keyword and the angle of your article, then click **Generate a draft**.
6. Open the draft, review it, and publish when you are happy with it.

Tip: set a spending limit in the console of your AI provider.

== Frequently Asked Questions ==

= Is Flow Assistant SEO free? =

Yes. The plugin is free and has no limit on the number of articles. Each generation is billed by your AI provider on your own account, usually a few cents per article depending on the model and the length. The generator shows the estimated cost before writing.

= Can I use ChatGPT / OpenAI to write WordPress articles with this plugin? =

Yes. Choose OpenAI in the generator and paste your OpenAI API key. You can also use Claude (Anthropic) or Gemini (Google).

= Where is my API key stored? =

Only in your browser. It is never sent to your website's server or to the plugin author. Use a dedicated key with a spending limit, on a trusted computer.

= Is the article published automatically? =

No. The plugin always creates a draft. Review it, add real examples and check the facts before publishing.

= Does it work with Yoast SEO, Rank Math and SEOPress? =

Yes. With the free version, copy the focus keyword, SEO title and meta description from the plugin box into your SEO plugin in one click. With the Pro version, Yoast SEO, Rank Math and SEOPress receive the values automatically. With All in One SEO, copy the values from the plugin box.

= Does it work with Elementor? =

Yes. Articles can be built with Elementor Heading and Text Editor widgets, and can reuse the design of a model page. The plugin also works with the block editor (Gutenberg), the classic editor and WPBakery.

= In which languages can it write? =

English, French, Portuguese and Spanish. The language of the article does not depend on the language of your dashboard.

= Is AI-written content bad for SEO? =

Search engines reward useful content, whoever writes it. That is why the plugin always creates a draft and asks for the angle of your article: add your own experience, examples and opinions before publishing. Content written only to manipulate rankings does not work, with or without AI.

= A Gemini model says it is overloaded =

Some recent Gemini models are often busy at Google. Choose Gemini 3.5 Flash-Lite or another provider, then start again.

== Screenshots ==

1. The AI article generator: add the angle of your article, an optional source text, the category and the featured image.
2. Choose the AI model (Claude, OpenAI or Gemini), the focus keyword and the secondary keywords.
3. A complete SEO draft generated by the AI, with featured image, title and introduction.
4. End of a generated article: call to action and FAQ with questions that open with a click.
5. Getting started box and connection to your AI provider, with a direct link to create your API key.
6. Settings: article language, length, tone and instructions used for every article.
7. Settings: Elementor theme title option and internal link settings.
8. Pro version: focus keyword, SEO title and meta description sent automatically to Yoast SEO, Rank Math or SEOPress.
9. Pro version: internal link suggestions to your other articles, inserted in one click.

== Changelog ==

= 1.3.2 =
* AI connection: a clearer link, right under the key field, to get an API key from the provider you chose.
* Simpler language names: Portuguese and Spanish.
* New description of the plugin on WordPress.org.

= 1.3.1 =
* AI connection: direct links to create an API key with Claude (Anthropic), OpenAI or Gemini (Google).

= 1.3.0 =
* New language: Spanish from Spain. The interface is translated (es_ES) and articles can be written in Spanish, with the vocabulary of Spain.
* List of plugins: the links under Flow Assistant SEO are now Settings, Deactivate and, in the free version, "Get Flow Assistant SEO Pro".
* The "Upgrade" entry of the menu is now called "Get Pro".
* The plugin logo is shown on the pricing and contact pages.

= 1.2.1 =
* The plugin has its own "Flow Assistant SEO" menu in the left bar: Settings, Generate an article, Account, Contact us. The old addresses (Settings > Flow Assistant SEO, Posts > Generate with AI) lead to the new pages.
* Easier start: a welcome message after activation leads to the settings first, then to the generator.
* Examples in the fields of the generator and in "Tone and instructions for all articles".
* The "Angle of this article" field accepts up to 1000 characters: add your own experience, examples or key points, and the AI builds the article around them.
* More concrete and nuanced articles: the AI is asked for practical examples, limits and nuances, never generic sentences, and for caution on health, legal or financial topics.
* Indicative cost: the generator shows the estimated cost of the article for the chosen model and length, then the cost calculated from the tokens actually used. The provider bills your own account; its invoice is the reference.
* Pro: the internal link suggestions box explains step by step how it works.

= 1.2.0 =
* The automatic filling of Yoast SEO, Rank Math and SEOPress is now part of the Pro version. The free version still writes the main keyword, SEO title and meta description, shown in the plugin box with "Copy" buttons. The values already saved in your SEO plugin are not changed.
* Fixed: a category name with "&" (for example "AI & Business") is now shown correctly in the "Draft created" table of the generator.

= 1.1.9 =
* Clearer labels: "Tone and instructions for all articles" in the settings (permanent instructions) and "Angle of this article" in the generator (only for the article being written).
* The description of the plugin lists the Pro features planned for the next versions.

= 1.1.8 =
* New setting: show the FAQ as questions that open with a click (works with Gutenberg, Elementor, WPBakery and the classic editor).
* The "Tone and instructions" setting now accepts up to 1000 characters (500 before).

= 1.1.7 =
* The main keyword typed by the user is kept word for word (with its articles and prepositions) instead of being shortened into a telegraphic phrase.
* Secondary keywords are written as natural expressions.
* News analysis: fewer repetitions of "according to the source", the source keeps its real nature, and general explanations are marked as such.

= 1.1.6 =
* The support e-mail address (help@aiflowia.com) is shown on the settings page and in the "Getting started" box of the generator.

= 1.1.5 =
* The styles added to the public pages are now enqueued with the WordPress functions.
* The translations are loaded on the init hook.

= 1.1.4 =
* The free version no longer contains any code of the Pro version: the Pro modules are loaded as optional modules, and they check the licence themselves.
* Names of the Freemius functions now start with the prefix of the plugin (Plugin Check).

= 1.1.3 =
* The code that loads the Pro modules is written as Freemius expects, so that it is fully removed from the free version.

= 1.1.2 =
* Shorter description (150 characters at most, as WordPress.org requires).
* Clearer help text for the news analysis: the AI writes an original analysis from the source, in its own words.
* The changelog of the versions before 1.0.0 is now in changelog.txt.

= 1.1.1 =
* The Pro code is now completely removed from the free version, as WordPress.org expects. No change for the users.

= 1.1.0 =
* The plugin is now organised in modules: a free version (article generator, SEO fields, Elementor layout, SEO box of the generated articles) and a Pro version that adds internal links and the optimization of existing articles ("Propose with AI", keyword checks). Nothing changes for the articles already created.
* The settings of the internal links are kept when the free version is used, and found again with the Pro version.
* Licences, payments and updates of the Pro version with Freemius. Nothing is sent to Freemius without the agreement of an administrator.
* Uninstallation is handled by Freemius: the plugin settings are still deleted, the values saved with each article stay.

= 1.0.0 =
* First stable version, shared with the community. Tested on real sites with Yoast SEO, Rank Math, SEOPress and All in One SEO, Elementor and OceanWP, and on fresh WordPress sites with PHP 7.4 and 8.4.
* New "Support" link in the list of plugins, to the plugin page: https://aiflowia.com/flow-assistant-seo/
* Description and frequently asked questions completed.

Earlier versions: see changelog.txt in the plugin folder.
