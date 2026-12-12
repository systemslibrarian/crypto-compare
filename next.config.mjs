import fs from "node:fs";
import path from "node:path";

/** @type {import('next').NextConfig} */
const isGithubActions = process.env.GITHUB_ACTIONS === "true";
const repoName = process.env.GITHUB_REPOSITORY?.split("/")[1] ?? "";

const cnameCandidates = [
	path.join(process.cwd(), "CNAME"),
	path.join(process.cwd(), "public", "CNAME"),
];

const hasCustomDomain = cnameCandidates.some((filePath) => {
	if (!fs.existsSync(filePath)) {
		return false;
	}

	return fs.readFileSync(filePath, "utf8").trim().length > 0;
});

const basePath = isGithubActions && repoName && !hasCustomDomain ? `/${repoName}` : "";

const nextConfig = {
	output: "export",
	trailingSlash: true,
	images: {
		unoptimized: true,
	},
	basePath,
	assetPrefix: basePath ? `${basePath}/` : undefined,
	env: {
		NEXT_PUBLIC_BASE_PATH: basePath,
	},
	webpack(config, { dev, isServer }) {
		if (!dev && !isServer && config.optimization?.splitChunks) {
			// The reference view needs these shared sources and display helpers
			// together. Keep one cacheable bundle as the advisory registry grows.
			const splitChunks = config.optimization.splitChunks;
			splitChunks.cacheGroups = {
				...splitChunks.cacheGroups,
				referenceContext: {
					name: "reference-context",
					test: /[\\/]src[\\/](?:data[\\/](?:provenance|securityAdvisories|catalogEvidence)|lib[\\/]assurance|components[\\/]ui)\.[jt]sx?$/,
					chunks: "all",
					minChunks: 2,
					priority: 20,
					enforce: true,
					reuseExistingChunk: true,
				},
			};
		}
		return config;
	},
};
export default nextConfig;
