.PHONY: rum-test
rum-test:
	mise exec -- node --test tests/rum/metrics.test.mjs
