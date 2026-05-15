const path = require('path');
const {UserscriptPlugin} = require('webpack-userscript');
const dev = process.env.NODE_ENV === 'development';

module.exports = {
  mode: 'production',
  entry: './src/scriptify-main.ts',
  output: {
    filename: dev ? 'scriptify.dev.user.js' : 'scriptify.pub.user.js',
    path: path.resolve(__dirname),
  },
  // Enable sourcemaps for debugging webpack's output.
  devtool: 'source-map',

  resolve: {
    // Add '.ts' and '.tsx' as resolvable extensions.
    extensions: ['', '.webpack.js', '.web.js', '.ts', '.tsx', '.js'],
  },

  module: {
    rules: [
      // All files with a '.ts' or '.tsx' extension will be handled by 'ts-loader'.
      {test: /\.tsx?$/, loader: 'ts-loader'},
      // All output '.js' files will have any sourcemaps re-processed by 'source-map-loader'.
      {test: /\.js$/, loader: 'source-map-loader'},
    ],
  },

  plugins: [
    new UserscriptPlugin({
      headers: path.join(__dirname, './src/meta.json'),
      metajs: false,
    }),
  ],
  optimization: {
    minimize: false,
  },
};
