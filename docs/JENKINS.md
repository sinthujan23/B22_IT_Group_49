# Jenkins (CI) with Allure Report

Jenkins runs the tests automatically, so nobody has to type the commands. When new code is pushed to GitHub,
Jenkins downloads it, starts the QA Training App, runs the Cucumber + Cypress tests and publishes the
**Allure Report** on the build page.

## What the pipeline does
The steps are in the `Jenkinsfile`:

1. **Install dependencies**: `npm ci`
2. **Start QA Training App**: uses the app if it already runs on `http://localhost:8080`, otherwise starts the
   jar given in `APP_JAR` (and stops it again at the end)
3. **Run tests**: the section chosen in the `SECTION` parameter, in headless Chrome
4. **Publish**: the Allure Report (with the trend across builds) and the Cucumber HTML report

The `SECTION` parameter can be `all` (default), `section1`, `section2` or `section3`.
Builds started by a new commit use `all`. To run one section, click **Build with Parameters**.

Build colours:

| Colour | Meaning |
|---|---|
| Green (SUCCESS) | All tests passed |
| Yellow (UNSTABLE) | Some tests failed. The report is still published |
| Red (FAILURE) | The pipeline itself broke, for example the app did not start |

With `all`, the build is **yellow**: the tests tagged with defect IDs fail on purpose until the app's defects
are fixed (see the failing tests of each section in the [README](../README.md)).

## Set up Jenkins on your computer
Everything is configured from `jenkins/casc.yaml` (Jenkins Configuration as Code), so there is no setup wizard
and no manual clicking. You need Java 17 or 21, Node.js and Google Chrome.

```bash
brew install jenkins-lts                        # once
cp jenkins/local.env.example jenkins/local.env  # once, then edit it (see below)
./jenkins/start-jenkins.sh                      # installs the plugins and Allure, then starts Jenkins
```

Keep that terminal open. Jenkins is ready after about a minute. Then:

1. Open **http://localhost:8090** (port 8090, because the app uses 8080).
2. Log in with the user and password from `jenkins/local.env`.
3. Open the job **IS4600-Group49** and click **Build Now** (or **Build with Parameters** to pick one section).
4. When the build finishes, open it and click **Allure Report**.

Jenkins also checks GitHub every 5 minutes and builds every new commit by itself.

## `jenkins/local.env`
Your own settings. This file is in `.gitignore`, so your password never goes to GitHub.

| Setting | What to put |
|---|---|
| `JENKINS_ADMIN_USER`, `JENKINS_ADMIN_PASSWORD` | The Jenkins login to create |
| `JENKINS_PORT` | Jenkins port (default 8090) |
| `JENKINS_JAVA`, `JENKINS_WAR` | Java and the Jenkins war file (the defaults fit Homebrew on a Mac) |
| `JENKINS_JOB_NAME` | Name of the pipeline job (default `IS4600-Group49`) |
| `REPO_URL`, `REPO_BRANCH` | The repository and the branch to build (default `main`; use your own branch to test it) |
| `NODE_BIN` | The folder that contains `node` and `npm` (find it with `dirname $(which node)`) |
| `DB_PORT` | MySQL port of the app's database (default 3306) |
| `APP_JAR`, `APP_JAVA`, `APP_ARGS` | Optional: the app jar, the Java to run it and extra arguments, so Jenkins can start the app itself |

## Files
| File | What it does |
|---|---|
| `Jenkinsfile` | The pipeline steps |
| `jenkins/start-jenkins.sh` | Installs the plugins and the Allure command line, then starts Jenkins |
| `jenkins/casc.yaml` | Jenkins settings: login, Allure tool, the pipeline job and its GitHub check |
| `jenkins/plugins.txt` | Jenkins plugins the project needs |
| `jenkins/ensure-app.sh` | Starts the QA Training App for a build if it is not running |
| `jenkins/stop-app.sh` | Stops the app again if the build started it |
| `jenkins/local.env.example` | Template for `jenkins/local.env` |
