// Jenkins pipeline: runs the Section 3 (225063F) Cucumber + Cypress tests against the QA Training App
// and publishes the Allure Report. Job and tools are set up by jenkins/casc.yaml (see README).
pipeline {
  agent any

  options {
    timestamps()
    buildDiscarder(logRotator(numToKeepStr: '20'))
    disableConcurrentBuilds()
  }

  environment {
    CI = 'true'
  }

  stages {
    stage('Install dependencies') {
      steps {
        sh 'node -v && npm -v'
        sh 'npm ci'
      }
    }

    stage('Start QA Training App') {
      steps {
        sh 'jenkins/ensure-app.sh'
      }
    }

    stage('Run Section 3 tests') {
      steps {
        sh 'rm -rf allure-results reports cypress/screenshots'
        // Failing tests mark the build UNSTABLE (yellow) instead of stopping it, so the report is still published.
        catchError(buildResult: 'UNSTABLE', stageResult: 'UNSTABLE') {
          sh 'npx cypress run --browser chrome --spec "cypress/e2e/features/section3/**/*.feature"'
        }
      }
    }
  }

  post {
    always {
      allure includeProperties: false, jdk: '', results: [[path: 'allure-results']]
      archiveArtifacts artifacts: 'reports/**, cypress/screenshots/**', allowEmptyArchive: true
      sh 'jenkins/stop-app.sh'
    }
  }
}
