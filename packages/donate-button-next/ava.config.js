const config = {
	extensions: ['ts', 'tsx'],
	babel: {
		testOptions: {
			presets: ['@babel/preset-react']
		}
	},
	environmentVariables: {
		// The hoisted TypeScript is newer than ts-node 9 can type-check with
		TS_NODE_TRANSPILE_ONLY: 'true',
		TS_NODE_COMPILER_OPTIONS: '{"module":"commonjs"}'
	},
	require: ['ts-node/register', 'tsconfig-paths/register']
};

export default config;
