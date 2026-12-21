OPENAPI_CONFIGS := $(shell find openapi -type f -name '*.openapitools.yaml' | sort)
OPENAPI_OUTPUT_DIRS := $(shell awk '/^outputDir:/{print $$2}' $(OPENAPI_CONFIGS))
RUM_PROJECT_DIR := packages/jobdeck/rum/csharp

.PHONY: openapi-clean
openapi-clean:
	@for output_dir in $(OPENAPI_OUTPUT_DIRS); do \
		case "$$output_dir" in \
			packages/*) rm -rf -- "$$output_dir" ;; \
			*) echo "refusing to clean unexpected OpenAPI output directory: $$output_dir" >&2; exit 1 ;; \
		esac; \
	done
	@rm -f -- $(RUM_PROJECT_DIR)/wwwroot/metrics.js

.PHONY: openapi-generate
openapi-generate: openapi-clean
	@for config in $(OPENAPI_CONFIGS); do \
		output_dir=$$(awk '/^outputDir:/{print $$2}' "$$config"); \
		ignore_file="$${config%.openapitools.yaml}.ignore"; \
		if [ -f "$$ignore_file" ]; then \
			# Copy before generation because openapi-clean removes the generated ignore file. \
			mkdir -p "$$output_dir"; \
			cp "$$ignore_file" "$$output_dir/.openapi-generator-ignore"; \
		fi; \
		mise exec -- openapi-generator-cli generate -c "$$config" || exit $$?; \
	done
	@mkdir -p $(RUM_PROJECT_DIR)/wwwroot
	@export LC_ALL=C; { \
		printf '%s\n\n' '// Generated from openapi/jobdeck/rum/v1/metrics.yaml; do not edit.' && \
		cat $(RUM_PROJECT_DIR)/Generated/Jobdeck.Rum.V1/Models/*.serialize.js \
		    $(RUM_PROJECT_DIR)/Generated/Jobdeck.Rum.V1/Controllers/*.metrics.js; \
	} > $(RUM_PROJECT_DIR)/wwwroot/metrics.js
