#!/usr/bin/env bash
# Starts a local Jenkins on http://localhost:8090 that is set up from jenkins/casc.yaml
# (admin user, Allure tool, and the pipeline job, "IS4600-Group49" by default).
# Settings come from jenkins/local.env (copy jenkins/local.env.example).
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
if [ -f "$DIR/local.env" ]; then set -a; . "$DIR/local.env"; set +a; fi

JAVA="${JENKINS_JAVA:-java}"
WAR="${JENKINS_WAR:-/opt/homebrew/opt/jenkins-lts/libexec/jenkins.war}"
PORT="${JENKINS_PORT:-8090}"
export JENKINS_HOME="${JENKINS_HOME:-$HOME/.jenkins-qa}"
PM="${PLUGIN_MANAGER_JAR:-$HOME/.jenkins-tools/jenkins-plugin-manager.jar}"

if [ ! -f "$PM" ]; then
  mkdir -p "$(dirname "$PM")"
  curl -sSL -o "$PM" \
    https://github.com/jenkinsci/plugin-installation-manager-tool/releases/download/2.13.2/jenkins-plugin-manager-2.13.2.jar
fi

# Allure 2 command line used by the Jenkins Allure plugin (the plugin's automatic installer has no
# download data for its current version, so it is downloaded here from Maven Central).
ALLURE_VERSION="${ALLURE_VERSION:-2.46.2}"
export ALLURE_HOME="${ALLURE_HOME:-$HOME/.jenkins-tools/allure-$ALLURE_VERSION}"
if [ ! -x "$ALLURE_HOME/bin/allure" ]; then
  mkdir -p "$(dirname "$ALLURE_HOME")"
  curl -sSL -o "/tmp/allure-$ALLURE_VERSION.zip" \
    "https://repo1.maven.org/maven2/io/qameta/allure/allure-commandline/$ALLURE_VERSION/allure-commandline-$ALLURE_VERSION.zip"
  unzip -q -o "/tmp/allure-$ALLURE_VERSION.zip" -d "$(dirname "$ALLURE_HOME")"
  rm -f "/tmp/allure-$ALLURE_VERSION.zip"
fi

mkdir -p "$JENKINS_HOME/plugins"
"$JAVA" -jar "$PM" --war "$WAR" --plugin-download-directory "$JENKINS_HOME/plugins" \
  --plugin-file "$DIR/plugins.txt"

export CASC_JENKINS_CONFIG="$DIR/casc.yaml"
echo "Starting Jenkins on http://localhost:$PORT (JENKINS_HOME=$JENKINS_HOME)"
exec "$JAVA" -Djenkins.install.runSetupWizard=false -jar "$WAR" \
  --httpListenAddress=127.0.0.1 --httpPort="$PORT"
