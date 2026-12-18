const gulp = require('gulp');
const gulpLoadPlugins = require('gulp-load-plugins');
const path = require('path');
const del = require('del');

const plugins = gulpLoadPlugins();

const paths = {
  js: ['./**/*.js', '!dist/**', '!node_modules/**', '!coverage/**'],
  nonJs: ['./package.json', './.gitignore', './.env'],
  tests: './server/tests/*.js',
};

// Clean up dist and coverage directory
function clean(done) {
  del.sync([
    'dist/**',
    'dist/.*',
    'coverage/**',
    '!dist',
    '!coverage',
  ]);

  done();
}

// Copy non-js files to dist
function copy() {
  return gulp.src(paths.nonJs)
    .pipe(plugins.newer('dist'))
    .pipe(gulp.dest('dist'));
}

// Compile ES6 to ES5 and copy to dist
function babel() {
  return gulp.src([...paths.js, '!gulpfile.babel.js'], { base: '.' })
    .pipe(plugins.newer('dist'))
    .pipe(plugins.sourcemaps.init())
    .pipe(plugins.babel({
      presets: ['@babel/env', '@babel/react'],
    }))
    .pipe(plugins.sourcemaps.write('.', {
      includeContent: false,
      sourceRoot(file) {
        return path.relative(file.path, __dirname);
      },
    }))
    .pipe(gulp.dest('dist'));
}

// Start server with restart on file changes
function nodemon(done) {
  plugins.nodemon({
    script: path.join('dist', 'index.js'),
    ext: 'js',
    ignore: ['node_modules/**/*.js', 'dist/**/*.js', 'gulpfile.babel.js'],
    tasks: ['copy', 'babel'],
    done,
  });

  done();
}

exports.copy = copy;
exports.babel = babel;

// gulp serve for development
exports.serve = gulp.series(clean, copy, babel, nodemon);

// default task: clean dist, compile js files and copy non-js files.
exports.default = gulp.series(clean, copy, babel);
