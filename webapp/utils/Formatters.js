sap.ui.define(["scm/finelinea/scmfinelinea/utils/Utils"], function (Utils) {
	"use strict";
	return {
		date2MesAno: function (iValue) {
			if (Utils.isEmpty(iValue)) {
				return "";
			}
			var dateFormat = sap.ui.core.format.DateFormat.getDateInstance({
				pattern: "MM/yyyy",
				UTC: true
			});
			return dateFormat.format(iValue);
		},
		date2pattern: function (iValue, pattern) {
			if (Utils.isEmpty(iValue)) {
				return "";
			}
			var dateFormat;
			if (pattern === null || pattern === undefined || pattern === "") {
				dateFormat = sap.ui.core.format.DateFormat.getDateInstance({
					style: 'short',
					//pattern: this.getResourceBundle().getText("FormatoData"),
					UTC: true
				});
			} else {
				dateFormat = sap.ui.core.format.DateFormat.getDateInstance({
					pattern: pattern,
					UTC: true
				});
			}

			return dateFormat.format(iValue);
		},
		chargFormatter: function (v1) {
			if (Utils.isEmpty(v1) || parseInt(v1) == 0) {
				return "-----";
			} else {
				return parseInt(v1);
			}
		},
		abapDate2pattern: function (iValue, pattern) {
			if (Utils.isEmpty(iValue)) {
				return "";
			}
			var dateFormat;
			if (pattern === null || pattern === undefined || pattern === "") {
				dateFormat = sap.ui.core.format.DateFormat.getDateInstance({
					style: 'short',
					//pattern: this.getResourceBundle().getText("FormatoData"),
					UTC: true
				});
			} else {
				dateFormat = sap.ui.core.format.DateFormat.getDateInstance({
					pattern: pattern,
					UTC: true
				});
			}
			iValue = new Date(iValue.substring(0, 4), (parseInt(iValue.substring(4, 6)) - 1), iValue.substring(6, 8));
			// var dateFormat = sap.ui.core.format.DateFormat.getDateInstance({
			// 	pattern: pattern,
			// 	UTC: true
			// });
			return dateFormat.format(iValue);
		},
		abapTime2Time: function (iValue) {
			if (Utils.isEmpty(iValue)) {
				return "";
			}
			return iValue.substring(0, 2) + ':' + iValue.substring(2, 4);
		},
		formatTime: function (time) {
			var timeFormat = sap.ui.core.format.DateFormat.getTimeInstance({
				pattern: "HH:mm:ss"
			});
			var TZOffsetMs = new Date(0).getTimezoneOffset() * 60 * 1000;
			var timeStr = timeFormat.format(new Date(time.ms + TZOffsetMs));
			return timeStr;
		},
		formatTimeShort: function (time) {
			var timeFormat = sap.ui.core.format.DateFormat.getTimeInstance({
				pattern: "HH:mm"
			});
			var TZOffsetMs = new Date(0).getTimezoneOffset() * 60 * 1000;
			var timeStr = timeFormat.format(new Date(time.ms + TZOffsetMs));
			return timeStr;
		},
		i18nFormatter: function (v1) {
			if (v1.substring(0, 4) === 'i18n') {
				var i18n = v1.substring(4).split('|');
				return this.getResourceBundle().getText(i18n.shift(), i18n);
			} else {
				return v1;
			}
		},
		booleanLenght: function (text, op, len) { // string,['>','>=','<','<=','=''],int
			//ex: 'aaaa','>',0 ------ true
			//'aaaa','=',0 ------ false 
			if (text == undefined || text == null || op == undefined || op == null || len == undefined || len == null) {
				return false;
			}
			return eval(text.length + ' ' + op + ' ' + len);
		},
		abapBoolean: function (val) {
			if (Utils.isEmpty(val)) {
				return false;
			} else {
				return true;
			}
		},
		booleanAND: function (val1, val2) {
			if (Utils.isEmpty(val1) || Utils.isEmpty(val2)) {
				return false;
			} else if (val1 == false || val2 == false) {
				return false;
			} else {
				return true;
			}
		},
		parseInt: function (v1) {
			if (Utils.isEmpty(v1)) {
				return "";
			} else {
				return parseInt(v1);
			}
		},
		poiTakeitIcon: function (v1) {
			return (v1 === true) ? "sap-icon://complete" : "";
		},

		concatenate: function (text1, text2, text3, text4, text5, text6) {
			text1 = (!text1) ? "" : text1;
			text2 = (!text2) ? "" : text2;
			text3 = (!text3) ? "" : text3;
			text4 = (!text4) ? "" : text4;
			text5 = (!text5) ? "" : text5;
			text6 = (!text6) ? "" : text6;
			return text1 + text2 + text3 + text4 + text5 + text6;
		},
		fileSize: function (sValue) {
			jQuery.sap.require("sap.ui.core.format.FileSizeFormat");
			if (jQuery.isNumeric(sValue)) {
				return sap.ui.core.format.FileSizeFormat.getInstance({
					binaryFilesize: false,
					maxFractionDigits: 1,
					maxIntegerDigits: 3
				}).format(sValue);
			} else {
				return sValue;
			}
		},
	};
});