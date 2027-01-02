// Jenkins pipeline for the IS4600 Group 49 test automation (Cucumber + Cypress).
// Runs the tests of the chosen section against the QA Training App and publishes the Allure Report.
// The job and the Allure tool are set up by jenkins/casc.yaml (see docs/JENKINS.md).
pipeline {
  agent any

  parameters {
    choice(name: 'SECTION', choices: ['all', 'section1', 'section2', 'section3'],
           description: 'Which tests to run: all sections, or only one section')
  }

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

    stage('Run tests') {
      steps {
        sh 'rm -rf allure-results reports cypress/screenshots'
        script {
          def section = params.SECTION ?: 'all'
          def spec = section == 'all' ? 'cypress/e2e/features/**/*.feature' : "cypress/e2e/features/${section}/**/*.feature"
          echo "Running ${section}: ${spec}"
          // Failing tests mark the build UNSTABLE (yellow) instead of stopping it, so the report is still published.
          catchError(buildResult: 'UNSTABLE', stageResult: 'UNSTABLE') {
            sh "npx cypress run --browser chrome --spec \"${spec}\""
          }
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
