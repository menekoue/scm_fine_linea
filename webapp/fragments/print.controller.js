sap.ui.define([
	"scm/finelinea/scmfinelinea/controller/BaseController",
	"sap/ui/model/json/JSONModel",
	"sap/m/MessageToast",
	"sap/ui/Device",
	"scm/finelinea/scmfinelinea/model/formatter",
	"scm/finelinea/scmfinelinea/utils/Formatters",
	"scm/finelinea/scmfinelinea/utils/Utils",
	'jquery.sap.global',
	'sap/m/Link',
	'sap/m/Label',
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	'sap/m/Text'

], function (BaseController, JSONModel, MessageToast, Device, formatter, Formatters, Utils, jQuery, Link, Label, Filter, FilterOperator,
	Text) {
	"use strict";

	return BaseController.extend("scm.finelinea.scmfinelinea.fragments.print", {

		formatter: formatter,
		formatters: Formatters,

		handleBtClose: function (oEvent) {
			// var that = this.opener.getController();
			var dialog = oEvent.getSource().getParent();
			// oEvent.getSource().getParent().getParent().getController()._onObjectMatched();
			try {
				this.opener.getController().handleBtClose(oEvent);
				return;
			} catch (err) {
				//console.log('handleBtCloseManualWeighingDialog nao implementado');
			}
			// that.setViewProperty("/Weigh", parseFloat(that.getViewProperty("/ManualWeigh")));
			//sap.ui.getCore().byId("pedana").setValue("");
			//sap.ui.getCore().byId("orderToprint").setValue("");
			dialog.close();
			//dialog.destroy();
			
		},
		handleBtClear: function (oEvent) {
			// var that = this.opener.getController();
			var dialog = oEvent.getSource().getParent();
			// oEvent.getSource().getParent().getParent().getController()._onObjectMatched();
			try {
				this.opener.getController().handleBtClose(oEvent);
				return;
			} catch (err) {
				//console.log('handleBtCloseManualWeighingDialog nao implementado');
			}
			// that.setViewProperty("/Weigh", parseFloat(that.getViewProperty("/ManualWeigh")));
			//sap.ui.getCore().byId("pedana").setValue("");
			sap.ui.getCore().byId("orderToprint").setValue("");
			//dialog.close();
			
			
		},
		handleBtOk: function (oEvent) {
			var pedana = "";
			var gate = "";
			
			
			if (sap.ui.getCore().byId("orderToprint").getValue() == "") {
				sap.m.MessageToast.show("Inserire ordine");
				return;			
		}
			var sURI = "/sap/opu/odata/sap/ZSCM_FINE_LINEA_SRV";
			var oDataModel = new sap.ui.model.odata.ODataModel(sURI, true);
			oDataModel.callFunction("/SetPrint", "POST",
				{
					Pedana: sap.ui.getCore().byId("pedana").getValue(),
					Aufnr: sap.ui.getCore().byId("orderToprint").getValue(),					
					
				}, null,
				function (oDataClose, responseClose) {
					var ret = oDataClose.Return;					
					// sap.m.MessageToast.show( ret, {
					// 	duration: 5000
					// })
				},
				function (oError) {

				});
			var dialog = oEvent.getSource().getParent();
			//oEvent.getSource().getParent().getParent().getController()._onObjectMatched();
			try {
				this.opener.getController().handleBtClose(oEvent);
				return;
			} catch (err) {

			}
			//sap.ui.getCore().byId("pedana").setValue("");
			sap.ui.getCore().byId("orderToprint").setValue("");
			dialog.close();

			
		},
		
		


		// handleAfterClose: function (oEvent) {
		// 	// var that = this.opener.getController();
		// 	var dialog = oEvent.getSource().getParent();
		// 	// oEvent.getSource().getParent().getParent().getController()._onObjectMatched;
		// 	try {
		// 		this.opener.getController().handleAfterClose(oEvent);
		// 		return;
		// 	} catch (err) {
				
		// 	}
			
		//  },
	});
});