sap.ui.define([], function() {
	"use strict";
	return {
		stringPad: function(sVal, sChar, iSize, sLR) {
			if (this.isEmpty(sVal) || this.isEmpty(sChar) || this.isEmpty(iSize)) {
				return sVal;
			}
			sVal = sVal.toString();
			while (sVal.length < iSize) {
				if (sLR == 'R') {
					sVal = sVal + sChar;
				} else {
					sVal = sChar + sVal;
				}
			}
			return sVal;
		},
		isNull: function(iValue) {
			return (iValue === null || iValue === undefined);
		},

		isEmpty: function(iValue) {
			return (iValue === null || iValue === undefined || iValue.length === 0);
		},
		msgToast: function(msg) {
			sap.m.MessageToast.show(msg);
		},
		objClone: function(obj) {
			return jQuery.extend(true, {}, obj);
		},
		confirm: function(msg, fnYes, fnNo) {
			sap.m.MessageBox.confirm(
				msg, {
					icon: sap.m.MessageBox.Icon.QUESTION,
					// title: '',
					actions: [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
					onClose: function(oAction) {
						switch (oAction) {
							case 'YES':
								if (typeof fnYes === "function") {
									fnYes();
								}
								break;
							case 'NO':
								if (typeof fnNo === "function") {
									fnNo();
								}
								break;
						}
					}
				}
			);
		},

		msgError: function(msg, fnClose) {
			sap.m.MessageBox.error(msg, {
				actions: [sap.m.MessageBox.Action.CLOSE],
				onClose: function(oAction) {
					if (typeof fnClose === "function") {
						fnClose();
					}
				}
			});
		},
		
		openLongText: function(that, viewToAdd, mSettings) {
			/*Utils.openLongText(this, this.oDialog, {
				dialogName: "justifyDialog",
				title: this.i18n.getText("Justificativaparaalteracaodeprazo"),
				label: this.i18n.getText("Justificativa"),
				bindValue: 'Justificativa',
				maxLength:0,
				required: true,
				requiredText: this.i18n.getText("Justificativa"),
				bt1Text: this.i18n.getText("Continuar"),
				fnClose: function() {
					console.log('fnClose');
				}.bind(this),
				bt2Visible: true,
				bt2Text: this.i18n.getText("Cancelar"),
				fnBt2: function() {
					console.log('fnBt2');
				}.bind(this)
			});*/
			if (this.isEmpty(mSettings)) {
				mSettings = {};
			}
			var dialogName = (this.isEmpty(mSettings.dialogName)) ? "openLongTextDialog" : mSettings.dialogName;
			var title = (this.isEmpty(mSettings.title)) ? "TITULO" : mSettings.title;
			var label = (this.isEmpty(mSettings.label)) ? "TEXTO" : mSettings.label;
			var bindValue = (this.isEmpty(mSettings.bindValue)) ? null : mSettings.bindValue;
			var maxLength = (this.isEmpty(mSettings.maxLength)) ? 0 : mSettings.maxLength;
			var required = (this.isEmpty(mSettings.required)) ? false : mSettings.required;
			var requiredText = (this.isEmpty(mSettings.requiredText)) ? null : mSettings.requiredText;
			var fnClose = (typeof mSettings.fnClose !== "function") ? function() {} : mSettings.fnClose;
			var bt2Visible = (this.isEmpty(mSettings.bt2Visible)) ? false : mSettings.bt2Visible;
			var bt1Text = (this.isEmpty(mSettings.bt1Text)) ? null : mSettings.bt1Text;
			var bt2Text = (this.isEmpty(mSettings.bt2Text)) ? null : mSettings.bt2Text;
			var fnBt2 = (typeof mSettings.fnBt2 !== "function") ? function() {} : mSettings.fnBt2;

			// if (!this.isEmpty(that[dialogName])) {
			// 	that[dialogName].destroy();
			// 	delete that[dialogName];
			// }

			if (this.isEmpty(that[dialogName])) {
				that[dialogName] = sap.ui.xmlfragment(
					"intercos.ewm.bom_adjustment.fragments.LongTextDialog",
					that
				);
				viewToAdd.addDependent(that[dialogName]);
			}
			var cont = that[dialogName].getContent(),
				buts = that[dialogName].getButtons(),
				i,
				iTA;
			that[dialogName].setTitle(title);
			for (i = 0; i < cont.length; i++) {
				switch (cont[i].getMetadata().getElementName()) {
					case 'sap.m.Label':
						cont[i].setText(label);
						cont[i].setRequired(required);
						break;
					case 'sap.m.TextArea':
						iTA = cont[i];
						if (!this.isEmpty(bindValue)) {
							cont[i].bindValue(bindValue);
						}
						iTA.setMaxLength(maxLength);
						cont[i].setValueLiveUpdate(true);
						//cont[i].setValue("");
						break;
				}
			}

			var fnPressHandler = function(oEvent) {
				if (iTA.getValue().length > 0 || !required) {
					iTA.setValueState(sap.ui.core.ValueState.None);
					iTA.setValueStateText("");
					that[dialogName].close();
					fnClose();
					oEvent.getSource().detachPress(fnPressHandler);
				} else {
					if (required) {
						iTA.setValueState(sap.ui.core.ValueState.Error);
					}
					if (!this.isEmpty(requiredText)) {
						iTA.setValueStateText(requiredText);
					}
				}
			}.bind(this);

			var fnBt2PressHandler = function(oEvent) {
				that[dialogName].close();
				fnBt2();
				oEvent.getSource().detachPress(fnBt2PressHandler);
			}.bind(this);

			buts[0].attachPress(fnPressHandler);
			buts[1].attachPress(fnBt2PressHandler);
			buts[1].setVisible(bt2Visible);
			if (!this.isEmpty(bt1Text)) {
				buts[0].setText(bt1Text);
			}
			if (!this.isEmpty(bt2Text)) {
				buts[1].setText(bt2Text);
			}
			that[dialogName].open();
		},
	};
});