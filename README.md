## Editing the school calendar

All events live in **[`content/calendar/events.csv`](content/calendar/events.csv)**,
with one row per event. Open it in Excel or Google Sheets, make changes, then
save/export it as **CSV (UTF-8, comma-separated)** back to the same path. Keep
the header row. Gatsby reads the CSV directly; there are no per-event Markdown
files to maintain. CSV saves update the running local preview automatically.

| Column | What to enter |
| --- | --- |
| `slug` | Unique event URL such as `/calendar/family-picnic/`. Keep existing values to preserve bookmarks. |
| `title` | Event name. |
| `date` | First day, formatted `YYYY-MM-DD`. |
| `endDate` | Optional last day, inclusive, formatted `YYYY-MM-DD`. |
| `category` | `school`, `closed`, `formal`, `theme`, or `conferences`. |
| `time` | Optional Eastern time, for example `6:00 PM`. Leave blank when unspecified. |
| `noSchool` | `true` or `false`; include conferences that close school in the No school filter. |
| `detail` | Optional notes, such as a rain date or field-trip details. |

Spreadsheet exports quote commas and multiline notes automatically. When editing
the CSV by hand, enclose those cells in double quotes and escape a quote as `""`.
Invalid dates, categories, duplicate URLs, and malformed rows produce errors with
the CSV row number. Removing a row removes that event from the calendar and its
detail page. Events remain included in site search.

School-year boundaries, preliminary status, and trimester dates live in
`content/calendar-settings.json`. The calendar introduction is still editable as
a Page in the CMS; events are maintained in the CSV rather than a CMS collection.
Run `npm run test:calendar` to validate CSV data and calendar behavior.

## Inquiry form integration

The existing Netlify inquiry form can additionally send submissions to Google Apps
Script to save a Google Sheet row, notify admissions and optionally send personalized
applicant replies based on grade and selected interests. Google automation
runs after Netlify accepts the submission and does not block form intake.

See [the inquiry guide](integrations/inquiry-production/README.md) for webhook setup,
Google account migration, recovery and validation. Run `npm test` for mocked backend
checks and `npm run build` for Gatsby.

## Summer Program 2027

The summer page lives at `/programs/summer-exploration`, with links from Programs
and the homepage banner. Page copy is in
`content/page/programs-summer-exploration/index.md`. The old
`/programs/summer-camp` address permanently redirects through `netlify.toml` after
deployment.
See [the Summer Program form guide](integrations/summer-camp/README.md) to preserve
the existing Google Form's manual edits, configure its single thank-you reply,
and link a Google Sheet for responses. The website's inquiry link is in
`content/summer-camp.json` (also editable under CMS → Config → Summer Program).
Keep the published form link configured for the summer inquiry button.
Run `npm run test:summer-camp` for the Google automation's mocked checks.

<!-- AUTO-GENERATED-CONTENT:START (STARTER) -->
<p align="center">
  <a href="https://www.gatsbyjs.org">
    <img alt="Gatsby" src="https://www.gatsbyjs.org/monogram.svg" width="60" />
  </a>
</p>
<h1 align="center">
  Gatsby's blog starter
</h1>

Kick off your project with this blog boilerplate. This starter ships with the main Gatsby configuration files you might need to get up and running blazing fast with the blazing fast app generator for React.

_Have another more specific idea? You may want to check out our vibrant collection of [official and community-created starters](https://www.gatsbyjs.org/docs/gatsby-starters/)._

## 🚀 Quick start

1.  **Create a Gatsby site.**

    Use the Gatsby CLI to create a new site, specifying the blog starter.

    ```shell
    # create a new Gatsby site using the blog starter
    gatsby new my-blog-starter https://github.com/gatsbyjs/gatsby-starter-blog
    ```

1.  **Start developing.**

    Navigate into your new site’s directory and start it up.

    ```shell
    cd my-blog-starter/
    gatsby develop
    ```

1.  **Open the source code and start editing!**

    Your site is now running at `http://localhost:8000`!

    _Note: You'll also see a second link: _`http://localhost:8000/___graphql`_. This is a tool you can use to experiment with querying your data. Learn more about using this tool in the [Gatsby tutorial](https://www.gatsbyjs.org/tutorial/part-five/#introducing-graphiql)._

    Open the `my-blog-starter` directory in your code editor of choice and edit `src/pages/index.js`. Save your changes and the browser will update in real time!

## 🧐 What's inside?

A quick look at the top-level files and directories you'll see in a Gatsby project.

    .
    ├── node_modules
    ├── src
    ├── .gitignore
    ├── .prettierrc
    ├── gatsby-browser.js
    ├── gatsby-config.js
    ├── gatsby-node.js
    ├── gatsby-ssr.js
    ├── LICENSE
    ├── package-lock.json
    ├── package.json
    └── README.md

1.  **`/node_modules`**: This directory contains all of the modules of code that your project depends on (npm packages) are automatically installed.

2.  **`/src`**: This directory will contain all of the code related to what you will see on the front-end of your site (what you see in the browser) such as your site header or a page template. `src` is a convention for “source code”.

3.  **`.gitignore`**: This file tells git which files it should not track / not maintain a version history for.

4.  **`.prettierrc`**: This is a configuration file for [Prettier](https://prettier.io/). Prettier is a tool to help keep the formatting of your code consistent.

5.  **`gatsby-browser.js`**: This file is where Gatsby expects to find any usage of the [Gatsby browser APIs](https://www.gatsbyjs.org/docs/browser-apis/) (if any). These allow customization/extension of default Gatsby settings affecting the browser.

6.  **`gatsby-config.js`**: This is the main configuration file for a Gatsby site. This is where you can specify information about your site (metadata) like the site title and description, which Gatsby plugins you’d like to include, etc. (Check out the [config docs](https://www.gatsbyjs.org/docs/gatsby-config/) for more detail).

7.  **`gatsby-node.js`**: This file is where Gatsby expects to find any usage of the [Gatsby Node APIs](https://www.gatsbyjs.org/docs/node-apis/) (if any). These allow customization/extension of default Gatsby settings affecting pieces of the site build process.

8.  **`gatsby-ssr.js`**: This file is where Gatsby expects to find any usage of the [Gatsby server-side rendering APIs](https://www.gatsbyjs.org/docs/ssr-apis/) (if any). These allow customization of default Gatsby settings affecting server-side rendering.

9.  **`LICENSE`**: Gatsby is licensed under the MIT license.

10. **`package-lock.json`** (See `package.json` below, first). This is an automatically generated file based on the exact versions of your npm dependencies that were installed for your project. **(You won’t change this file directly).**

11. **`package.json`**: A manifest file for Node.js projects, which includes things like metadata (the project’s name, author, etc). This manifest is how npm knows which packages to install for your project.

12. **`README.md`**: A text file containing useful reference information about your project.

## 🎓 Learning Gatsby

Looking for more guidance? Full documentation for Gatsby lives [on the website](https://www.gatsbyjs.org/). Here are some places to start:

- **For most developers, we recommend starting with our [in-depth tutorial for creating a site with Gatsby](https://www.gatsbyjs.org/tutorial/).** It starts with zero assumptions about your level of ability and walks through every step of the process.

- **To dive straight into code samples, head [to our documentation](https://www.gatsbyjs.org/docs/).** In particular, check out the _Guides_, _API Reference_, and _Advanced Tutorials_ sections in the sidebar.

## 💫 Deploy

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/gatsbyjs/gatsby-starter-blog)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/import/project?template=https://github.com/gatsbyjs/gatsby-starter-blog)

## 🖼️ Netlify CDN

This project is deployed on Netlify, which automatically serves all static assets (including images) through their global CDN. This provides:

- **Global CDN delivery**: Images are served from edge locations worldwide for faster loading
- **Automatic caching**: Static assets are cached for optimal performance
- **No configuration needed**: All existing image paths continue to work as-is

### How It Works

- All images in your `/static/img/` folder are automatically served through Netlify's CDN
- No changes to existing image paths are required
- Gatsby's built-in image processing continues to work normally
- The `netlify.toml` file configures caching headers for optimal performance

<!-- AUTO-GENERATED-CONTENT:END -->
