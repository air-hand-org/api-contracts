.PHONY: rum-test
rum-test:
	mise exec -- node --test tests/rum/metrics.test.mjs
	@set -eu; \
		work_dir=$$(mktemp -d); \
		version=1.0.0-smoke; \
		dotnet pack packages/jobdeck/rum/csharp/Contracts.csproj -c Release -o "$$work_dir/feed" -p:Version="$$version"; \
		dotnet restore tests/rum/Consumer.csproj --source "$$work_dir/feed" --packages "$$work_dir/packages" -p:RumPackageVersion="$$version"; \
		dotnet publish tests/rum/Consumer.csproj --no-restore -c Release -o "$$work_dir/publish" -p:RumPackageVersion="$$version"; \
		mise exec -- node tests/rum/consumer.test.mjs "$$work_dir/publish"
