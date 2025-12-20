/* global QUnit */
QUnit.config.autostart = false;

sap.ui.getCore().attachInit(function () {
	"use strict";

	sap.ui.require([
		"scmfinelinea/scm_fine_linea/test/unit/AllTests"
	], function () {
		QUnit.start();
	});
});
