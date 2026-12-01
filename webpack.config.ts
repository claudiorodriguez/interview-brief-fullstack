import path from 'node:path';
import postCssNested from 'postcss-nested';
import { TsconfigPathsPlugin } from 'tsconfig-paths-webpack-plugin';
import type { Configuration as WebpackConfiguration, RuleSetRule } from 'webpack';
import type { Configuration as DevServerConfiguration } from 'webpack-dev-server';
import HtmlWebpackPlugin from 'html-webpack-plugin';
import { name as pkgName } from './package.json';

const BASE_URL = '/';

const getRules = (): RuleSetRule[] => [
  {
    exclude: /node_modules/,
    test: /\.(js|ts|tsx)$/,
    use: [
      {
        loader: 'swc-loader',
        options: {
          jsc: {
            parser: {
              syntax: 'typescript',
              tsx: true
            },
            transform: {
              react: {
                runtime: 'automatic'
              }
            },
            target: 'es2022'
          }
        }
      }
    ]
  },
  {
    loader: 'null-loader',
    test: /webpack-dev-server/
  },
  {
    test: /\.css$/,
    use: [
      {
        loader: 'style-loader',
        options: {
          esModule: false
        }
      },
      {
        loader: 'css-modules-typescript-loader'
      },
      {
        loader: 'css-loader',
        options: {
          esModule: false,
          importLoaders: 1,
          modules: {
            mode: 'local',
            exportLocalsConvention: 'as-is'
          },
          sourceMap: true
        }
      },
      {
        loader: 'postcss-loader',
        options: {
          postcssOptions: {
            plugins: [postCssNested()]
          },
          sourceMap: true
        }
      }
    ]
  },
  {
    generator: {
      filename: '[name]-[contenthash][ext]',
      outputPath: '../client'
    },
    include: path.resolve(__dirname, 'src'),
    parser: {
      dataUrlCondition: {
        maxSize: 0
      }
    },
    test: /\.(jpg|gif|woff2|otf|ttf|png|svg)$/,
    type: 'asset/resource'
  }
];

type Configuration = WebpackConfiguration & {
  devServer?: DevServerConfiguration;
};

const configClient: Configuration = {
  devtool: 'source-map',
  devServer: {
    hot: true,
    port: 8080,
    static: {
      directory: path.resolve(__dirname, 'dist', 'client')
    }
  } as DevServerConfiguration,
  entry: {
    index: `./src/client/index.tsx`
  },
  mode: 'development',
  module: { rules: getRules() },
  optimization: {
    minimize: false
  },
  output: {
    clean: true,
    devtoolFallbackModuleFilenameTemplate: `webpack:///${pkgName}/[resource-path]?[hash]`,
    devtoolModuleFilenameTemplate: `webpack:///${pkgName}/[resource-path]`,
    filename: '[name].js',
    hashFunction: 'xxhash64',
    path: path.resolve(__dirname, 'dist', 'client'),
    publicPath: BASE_URL
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: path.resolve(__dirname, 'src', 'client', 'index.html')
    })
  ],
  resolve: {
    extensions: ['.ts', '.tsx', '.css', '.scss', '.js'],
    plugins: [
      new TsconfigPathsPlugin({
        configFile: './tsconfig.client.json'
      })
    ]
  },
  stats: {
    errorDetails: true
  },
  target: 'web'
};

export default configClient;