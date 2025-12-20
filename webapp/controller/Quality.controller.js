sap.ui.define([
    "scm/finelinea/scmfinelinea/controller/BaseController",
    //"sap/ui/core/mvc/Controller",
    // "sap/ui/model/odata/v2/ODataModel",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/routing/History",
    "scm/finelinea/scmfinelinea/utils/Utils",
    "scm/finelinea/scmfinelinea/utils/Formatters",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/GroupHeaderListItem",
    "sap/ui/Device",
    "sap/ui/core/ws/WebSocket",
    // "production/pressate/model/formatter"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, History, Filter, FilterOperator, GroupHeaderListItem, Device
    ) {
        "use strict";
        var sURI = "/sap/opu/odata/sap/ZSCM_FINE_LINEA_SRV";
        var gv_url = "";
        var oSocket = "";
        var gv_pedana = "";
        var gv_ordine = "";
        var gv_numberInitial = 0;
        var gv_defectCode = "";
        var dateTimeString = "2024-03-15T08:00:00";
        var gv_newRequest = "";
        return BaseController.extend("scm.finelinea.scmfinelinea.controller.Quality", {
            // _oModel: null,
            // formatter: formatter,
            //  formatters: Formatters,
            onInit: function () {
                // Create a new Date object
                var today = new Date();

                // Extract the date components
                var dd = String(today.getDate()).padStart(2, '0'); // Get the day with leading zero if necessary
                var mm = String(today.getMonth() + 1).padStart(2, '0'); // January is 0, so we add 1
                var yyyy = today.getFullYear();

                // Extract the time components
                var hh = String(today.getHours()).padStart(2, '0'); // Get the hours with leading zero if necessary
                var min = String(today.getMinutes()).padStart(2, '0'); // Get the minutes with leading zero if necessary
                var ss = String(today.getSeconds()).padStart(2, '0'); // Get the seconds with leading zero if necessary

                // Assemble the date and time string in the format YYYY-MM-DD HH:MM:SS
                dateTimeString = yyyy + '-' + mm + '-' + dd + 'T' + hh + ':' + min + ':' + ss;
                var oViewModel = this._createViewModel();

                this.setModel(oViewModel, "viewModel");

                this.getRouter().getRoute("RouteQuality").attachPatternMatched(this.onRouteMatched, this);
                this.getRouter().attachBypassed(this.onBypassed, this);
                this.sPromotionPath = "/";
                this.metadataLoaded = false;
                this.getView().bindElement({
                    path: "viewModel>" + this.sPromotionPath,
                    events: {
                        dataRequested: function () {
                            this.setBusy(true);

                        }.bind(this),
                        dataReceived: function () {
                            this.setBusy(false);

                        }.bind(this),
                    }
                });

                var oDataModel = new sap.ui.model.odata.ODataModel(sURI, true);

                var serviceUrl = "/ZC_I_SCM_QPCT";
                oDataModel.read(serviceUrl, {
                    success: function (oCompleteEntry, response) {
                        var oResults = oCompleteEntry.results;
                        var json = new sap.ui.model.json.JSONModel(oCompleteEntry);
                        that.byId("tbDifetti").setModel(json);
                        that.byId("tbDifetti").bindRows("/results");
                        //that.byId("tbDifetti").setSelectionMode(sap.ui.table.SelectionMode.None);
                    }.bind(this),
                    error: function (oError) {
                        /* do something */
                        sap.m.MessageToast.show("Controllare pedana", {
                            duration: 3000
                        });
                        $(".sapMMessageToast").css("background", "#FF0000");
                    }
                });

                

                var that = this;
                oDataModel.callFunction("/GetConfig", "POST",
                    {

                    }, null,
                    function (oDataGetConfig, responseGetConfig) {
                        gv_url = oDataGetConfig.Return;
                        gv_url = gv_url + "/WEBSOCKET_APP";
                    },
                    function (oError) {

                    });
                var ws = new sap.ui.core.ws.WebSocket(gv_url);
                this.ws = ws;
                oSocket = ws;
                ws.attachOpen(function (oEvent) {
                    sap.m.MessageToast.show("Connessione stabilita!", {
                        duration: 2000
                    });
                    $(".sapMMessageToast").css("background", "#00FF00");
                    console.log("COLLEGAMENTO OK");
                });
                ws.attachMessage(function (oEvent) {
                    var wsAck = this.ws;
                    var response = JSON.parse(oEvent.mParameters.data);
                    if (response.Body != undefined) {
                        for (var i = 0; i < response.Body.Values.length; i++) {
                            console.log("RICEVUTO:" + response.Body.Values);
                            switch (response.Body.Values[i].name) {
                                case 'newRequest':
                                    switch (response.Body.Values[i].Value) {
                                        case '0':
                                            var newRequestAck = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/ack/newRequest",'
                                                + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/ack/newRequest" },Value: "0",DateTime: "' + dateTimeString + '"}] }}';

                                            wsAck.send(newRequestAck);
                                            console.log("SEND :" + newRequestAck);                                           
                                            // if (gv_newRequest == "X" && this.byId("order").getText() == "") {
                                            //      //Se è stata fatta una request ma l'ordine è vuoto , lo rileggo quì
                                            //     //Rileggo i dati
                                            //     for (var j = 0; j < response.Body.Values.length; j++) {

                                            //         if (response.Body.Values[j].name == "newPanelHU") {
                                            //             var pedana = response.Body.Values[j].Value;    
                                            //         }    
                                            //         if (response.Body.Values[j].name == "lenght") {
                                            //             var lenght = response.Body.Values[j].Value;    
                                            //         }    
                                            //         if (response.Body.Values[j].name == "averageThickness") {
                                            //             var averageThickness = response.Body.Values[j].Value;    
                                            //         }    
                                            //         if (response.Body.Values[j].name == "newPanelOrderNumber") {
                                            //             var newPanelOrderNumber = response.Body.Values[j].Value;    
                                            //         }    
                                            //         if (response.Body.Values[j].name == "width") {
                                            //             var width = response.Body.Values[j].Value;    
                                            //         }    
                                            //     }
                                            //     var dataCaract = [
                                            //         { "Caratteristica": "SPESSORE", "Valore": averageThickness },
                                            //         { "Caratteristica": "LARGHEZZA", "Valore": width },
                                            //         { "Caratteristica": "LUNGHEZZA", "Valore": lenght }
                                            //     ];
                                            //     var attModel = new sap.ui.model.json.JSONModel()
                                            //     attModel.setData(dataCaract);
                                            //     this.getView().setModel(attModel);
                                            //     this.getView().byId("tbCaratteristiche").bindRows("/");
    
                                            //     var that = this;
                                            //     that.byId("order").setText(newPanelOrderNumber);
                                            //     that.byId("orderPedana").setValue(pedana);
                                            //     var oDataModel = new sap.ui.model.odata.ODataModel(sURI, true);
                                            //     var serviceUrl = "/ZC_I_SCM_FINE_LINEA?$filter=" + "Pedana eq '" + pedana + "' and Aufnr eq '" + 
                                            //     + newPanelOrderNumber + "' and Spessore eq '" + averageThickness  + "' and Larghezza eq '" + width  + "' and Lunghezza eq '" + lenght +"'";
                                            //     oDataModel.read(serviceUrl, {
                                            //         success: function (oCompleteEntry, response) {
                                            //             var oResults = oCompleteEntry.results;                                     
                                                       
                                            //             //that.byId("order").setText(oResults[0].Aufnr);
                                            //             that.byId("sfc").setText(oResults[0].Sfc);
                                            //             that.byId("material").setText(oResults[0].Matnr);
                                            //             that.byId("description").setText(oResults[0].Maktx);
                                            //             that.byId("quantita").setText(oResults[0].Contatore);
                                                        
                                            //         }.bind(this),
                                            //         error: function (oError) {
                                            //             /* do something */
                                            //             sap.m.MessageToast.show("Controllare pedana", {
                                            //                 duration: 3000
                                            //             });
                                            //             $(".sapMMessageToast").css("background", "#FF0000");
                                            //         }
                                            //     }); 
                                            // }
                                            gv_newRequest = "";
                                            break;
                                        case '1':
                                            gv_newRequest = "X";                                              
                                            for (var j = 0; j < response.Body.Values.length; j++) {

                                                if (response.Body.Values[j].name == "newPanelHU") {
                                                    var pedana = response.Body.Values[j].Value;
                                                }
                                                if (response.Body.Values[j].name == "lenght") {
                                                    var lenght = response.Body.Values[j].Value;
                                                }
                                                if (response.Body.Values[j].name == "averageThickness") {
                                                    var averageThickness = response.Body.Values[j].Value;
                                                }
                                                if (response.Body.Values[j].name == "newPanelOrderNumber") {

                                                    var newPanelOrderNumber = response.Body.Values[j].Value;
                                                }
                                                if (response.Body.Values[j].name == "width") {
                                                    var width = response.Body.Values[j].Value;
                                                }

                                                if (response.Body.Values[j].name == "sideControl") {
                                                    var sideControl = parseInt(response.Body.Values[j].Value);
                                                    sideControl = sideControl + 1.
                                                }

                                            }
                                            var newRequestAck = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/ack/newRequest",'
                                                + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/ack/newRequest" },Value: "1",DateTime: "' + dateTimeString + '"}] }}';
                                            // pedanaAck = pedanaAck.replace("&Pedana&", pedana);
                                            // if (newPanelOrderNumber == "" || newPanelOrderNumber == " ") {  
                                            //if (this.byId("order").getText()  == "" || this.byId("orderPedana").getText()  == " ") {                                               
                                           // }else{
                                            wsAck.send(newRequestAck);
                                           // }
                                            console.log("SEND :" + newRequestAck);

                                            var dataCaract = [
                                                { "Caratteristica": "SPESSORE", "Valore": averageThickness },
                                                { "Caratteristica": "LARGHEZZA", "Valore": width },
                                                { "Caratteristica": "LUNGHEZZA", "Valore": lenght },
                                                { "Caratteristica": "Facce da Controllare", "Valore": sideControl }
                                            ];
                                            var attModel = new sap.ui.model.json.JSONModel()
                                            attModel.setData(dataCaract);
                                            this.getView().setModel(attModel);
                                            this.getView().byId("tbCaratteristiche").bindRows("/");

                                            var that = this;
                                            //that.byId("order").setText(newPanelOrderNumber);
                                            that.byId("order").setText(gv_ordine);
                                            //that.byId("orderPedana").setValue(pedana);
                                            that.byId("orderPedana").setValue(gv_pedana);
                                            //newPanelOrderNumber = that.byId("order").getText();
                                            //pedana = that.byId("orderPedana").getValue();
                                            var oDataModel = new sap.ui.model.odata.ODataModel(sURI, true);
                                            var serviceUrl = "/ZC_I_SCM_FINE_LINEA?$filter=" + "Pedana eq '" + pedana + "' and Aufnr eq '" + 
                                            + newPanelOrderNumber + "' and Spessore eq '" + averageThickness  + "' and Larghezza eq '" + width  + "' and Lunghezza eq '" + lenght +"'";
                                            oDataModel.read(serviceUrl, {
                                                success: function (oCompleteEntry, response) {
                                                    var oResults = oCompleteEntry.results;                                        
                                                   
                                                    //that.byId("order").setText(oResults[0].Aufnr);
                                                    that.byId("sfc").setText(oResults[0].Sfc);
                                                    that.byId("material").setText(oResults[0].Matnr);
                                                    that.byId("description").setText(oResults[0].Maktx);
                                                    that.byId("quantita").setText(oResults[0].Contatore);
                                                    if (oResults[0].Monodecor == "X") {
                                                        gv_defectCode = "DIFETTI-01";
                                                        that.onPrimaScelta();
                                                        }
                                                    that.byId("tbDifetti").setSelectionMode(sap.ui.table.SelectionMode.Multitoggle);
                                                    
                                                }.bind(this),
                                                error: function (oError) {
                                                    /* do something */
                                                    sap.m.MessageToast.show("Controllare pedana", {
                                                        duration: 3000
                                                    });
                                                    $(".sapMMessageToast").css("background", "#FF0000");
                                                }
                                            });
                                            break;
                                        default:
                                    }
                                    break;
                                    case 'newPanelHU':
                                        var pedana = response.Body.Values[i].Value;                                        
                                        this.byId("orderPedana").setValue(pedana);
                                        if (pedana == "") {
                                            pedana = '0';
                                        }  
                                        gv_pedana = pedana;
                                        var pedanaAck = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/ack/new/newPanelHU",'
                                        + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/ack/new/newPanelHU" },Value: "&Pedana&",DateTime: "' + dateTimeString + '"}] }}';
                                    pedanaAck = pedanaAck.replace("&Pedana&", pedana);
                                    wsAck.send(pedanaAck);
                                    break;
                                    case 'averageThickness':
                                        var averageThickness = response.Body.Values[i].Value;
                                        var averageThicknessAck = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/ack/new/averageThickness",'
                                        + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/ack/new/averageThickness" },Value: "&averageThickness&",DateTime: "' + dateTimeString + '"}] }}';
                                        averageThicknessAck = averageThicknessAck.replace("&averageThickness&", averageThickness);
                                    wsAck.send(averageThicknessAck);
                                    break;
                                    case 'newPanelOrderNumber':
                                        var newPanelOrderNumber = response.Body.Values[i].Value;
                                        this.byId("order").setText(newPanelOrderNumber);
                                        if (newPanelOrderNumber == "") {
                                            newPanelOrderNumber = '0';
                                        }  
                                        gv_ordine = newPanelOrderNumber;
                                        var newPanelOrderNumberAck = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/ack/new/newPanelOrderNumber",'
                                        + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/ack/new/newPanelOrderNumber" },Value: "&newPanelOrderNumber&",DateTime: "' + dateTimeString + '"}] }}';
                                        newPanelOrderNumberAck = newPanelOrderNumberAck.replace("&newPanelOrderNumber&", newPanelOrderNumber);
                                    wsAck.send(newPanelOrderNumberAck);
                                    break;
                                    case 'width':
                                        var width = response.Body.Values[i].Value;
                                        var widthAck = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/ack/new/width",'
                                        + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/ack/new/width" },Value: "&width&",DateTime: "' + dateTimeString + '"}] }}';
                                        widthAck = widthAck.replace("&width&", width);
                                    wsAck.send(widthAck);
                                    break;
                                    case 'lenght':
                                        var lenght = response.Body.Values[i].Value;
                                        var lenghtAck = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/ack/new/lenght",'
                                        + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/ack/new/lenght" },Value: "&lenght&",DateTime: "' + dateTimeString + '"}] }}';
                                        lenghtAck = lenghtAck.replace("&lenght&", lenght);
                                    wsAck.send(lenghtAck);
                                    break;
                                    case 'qualityResultDone':

                                        switch (response.Body.Values[i].Value) {
                                            case '0':
                                               
                                            case '1':                                              
                                                var qualityResultDoneAck = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/req/qualityResultDone",'
                                                    + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/req/qualityResultDone" },Value: "0",DateTime: "' + dateTimeString + '"}] }}';
                                                
                                                wsAck.send(qualityResultDoneAck);
                                                console.log("SEND :" + qualityResultDoneAck);   
                                               
                                                break;
                                            default:
                                        }
                                        break;
                                        case 'receivedPanel_Ok':
                                            switch (response.Body.Values[i].Value) {
                                                case '0':
                                                    var receivedPanel_Ok = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/ack/receivedPanel_Ok",'
                                                        + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/ack/receivedPanel_Ok" },Value: "0",DateTime: "' + dateTimeString + '"}] }}';
        
                                                    wsAck.send(receivedPanel_Ok);
                                                    console.log("SEND :" + receivedPanel_Ok);
                                                    break;
                                                case '1':
                                                  
                                                    var receivedPanel_OkAck = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/ack/receivedPanel_Ok",'
                                                        + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/ack/receivedPanel_Ok" },Value: "1",DateTime: "' + dateTimeString + '"}] }}';
                                                    
                                                    wsAck.send(receivedPanel_OkAck);
                                                    console.log("SEND :" + receivedPanel_OkAck);
        
                                                   
                                                    break;
                                                default:
                                            }
                                            break;
                                            case 'receivedPanel_Error':
                                                switch (response.Body.Values[i].Value) {
                                                    case '0':
                                                        var receivedPanel_Error = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/ack/receivedPanel_Error",'
                                                            + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/ack/receivedPanel_Error" },Value: "0",DateTime: "' + dateTimeString + '"}] }}';
            
                                                        wsAck.send(receivedPanel_Error);
                                                        console.log("SEND :" + receivedPanel_Error);
                                                        break;
                                                    case '1':
                                                      
                                                        var receivedPanel_ErrorAck = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/ack/receivedPanel_Error",'
                                                            + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/ack/receivedPanel_Error" },Value: "1",DateTime: "' + dateTimeString + '"}] }}';
                                                        
                                                        wsAck.send(receivedPanel_ErrorAck);
                                                        console.log("SEND :" + receivedPanel_ErrorAck);
            
                                                       
                                                        break;
                                                    default:
                                                }
                                                break;
                                case 'sequenceNumberInitial':
                                    gv_numberInitial = parseInt(response.Body.Values[i].Value);
                                    break;

                            }
                        }
                    }
                    if (response.Success != undefined) {
                        if (response.Success == true) {
                        } else {
                            sap.m.MessageToast.show(response.Error.Message.Value, {
                                duration: 3000
                            });
                            $(".sapMMessageToast").css("background", "#FF0000");
                        }
                    }
                }.bind(this));
                this.intervalHandlePlcComp = setInterval(function () {                   
                    var testAck = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Memory/P202/Deposits_APP_to_DMC/Gate9/charg",'
                    + 'IsNative: true, Alias: "Memory/P202/Deposits_APP_to_DMC/Gate9/charg" },Value: "0",DateTime: "' + dateTimeString + '"}] }}';                
                ws.send(testAck);
                console.log("SEND :" + testAck);                    
                    setTimeout(function () {
                        console.log("************WATCHDOG*************************WATCHDOG*******************************");    
                    }, 3000)    
    
                }, 10000);


            },
            _createViewModel: function () {
                return new JSONModel({
                    delay: 0,
                    busy: false,
                    tbBusy: false,
                    delimiterDRS: "-",
                    massiveEnabled: false,
                    BalanceEnabled: true,
                });
            },
            /* =========================================================== */
            /* event handlers                                              */
            /* =========================================================== */
            onUpdateFinished: function (oEvent) {

            },
            onRouteMatched: function (oEvent) {
                console.log("onRouteMatched");
                //this.getModel().resetChanges();
            },

            onBypassed: function () {
                console.log("onBypassed");
                this.getModel().resetChanges();
            },

            onAfterRendering: function () {
                console.log('>>>>>>>>>>onAfterRendering');
                this.getModel().metadataLoaded().then(function (oSuccess) {
                    console.log('>>>>>>>>>>metadataLoaded');
                    this.initData();
                }.bind(this));
            },

            initData: function () {
                console.log('>>>>>>>>>>initData');
                this.getModel().setSizeLimit(150);
                this.metadataLoaded = true;
                this.setViewProperty("/busy", false);
                // this.aPoIds = [];
                this.loadAppState().then(function (oData) {
                    // console.log(oData);
                    if (oData != undefined) {
                        this.setViewProperty("/", oData);
                        //this.searchPressate();
                    }
                }.bind(this));
                // this.searchPressate();
            },


            btClearPress: function (oEvent) {
                this.setViewProperty("/pedanaId", null);

            },
            btSearchSfc: function (oEvent) {

                this.searchSfc();
                return true;
            },
            searchSfc: function (oEvent) {
                var that = this;
                if (!(this.getViewProperty("/pedanaId") === null)) {

                    var oDataModel = new sap.ui.model.odata.ODataModel(sURI, true);
                    var serviceUrl = "/ZC_I_SCM_INIZIOLINEA?$filter=" + "Pedana eq'" + this.getViewProperty("/pedanaId") + "' and Operation eq'READ'";
                    oDataModel.read(serviceUrl, {
                        success: function (oCompleteEntry, response) {
                            var oResults = oCompleteEntry.results;
                            var json = new sap.ui.model.json.JSONModel(oCompleteEntry);
                            that.byId("tbSfc").setModel(json);
                            that.byId("tbSfc").bindRows("/results");
                            that.byId("tbSfcTitle").setProperty("text", "Lista lavoro(" + oResults.length + ")");
                        }.bind(this),
                        error: function (oError) {
                            /* do something */
                            sap.m.MessageToast.show("Controllare pedana", {
                                duration: 3000
                            });
                            $(".sapMMessageToast").css("background", "#FF0000");
                        }
                    });

                }


            },
            onDefectSelect: function (oEvent) {
                var oTable = this.byId("tbDifetti");
                var iIndex = oTable.getSelectedIndex();
                var sPath = oTable.getContextByIndex(iIndex).sPath;
                var defect = oTable.getModel().getProperty(sPath);
                this.byId("terzaScelta").setEnabled(false);
                this.byId("primaScelta").setEnabled(false);
                this.byId("raffilo").setEnabled(false);
                if (defect.Code == "DIFETTI-01") {
                    this.byId("primaScelta").setEnabled(true);

                }

                if (defect.Code == "DIFETTI-RF") {
                    this.byId("raffilo").setEnabled(true);

                }

                if (defect.Code != "DIFETTI-RF" && defect.Code != "DIFETTI-01") {
                    this.byId("terzaScelta").setEnabled(true);

                }
                gv_defectCode = defect.Code;

            },
            onPrimaScelta: function (oEvent) {
                
                if (gv_defectCode == "") {
                    sap.m.MessageToast.show("Dichiarare difetto", {
                        duration: 3000
                    });
                    $(".sapMMessageToast").css("background", "#FF0000");
                } else {
                    this.byId("orderPrevious").setValue(this.byId("order").getText());
                    //Send sequence number
                    gv_numberInitial = gv_numberInitial + 1;
                    var messageInitialSeq = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/sequenceNumberInitial",'
                        + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/sequenceNumberInitial" },Value: "&InitNumber&",DateTime: "' + dateTimeString + '"}] }}';
                    messageInitialSeq = messageInitialSeq.replace("&InitNumber&", gv_numberInitial);
                    oSocket.send(messageInitialSeq);
                    //send sfc
                    var sfc = this.byId("sfc").getText();
                    var messageSfc = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/serialNumber",'
                        + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/serialNumber" },Value: "&sfc&",DateTime: "' + dateTimeString + '"}] }}';
                    messageSfc = messageSfc.replace("&sfc&", sfc);
                    oSocket.send(messageSfc);
                    //send qualità destination
                    var messageQualita = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/qualityDestination",'
                        + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/qualityDestination" },Value: "1",DateTime: "' + dateTimeString + '"}] }}';
                    oSocket.send(messageQualita);                    
                   
                    //Send final number
                    var messageFinalSeq = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/sequenceNumberFinal",'
                        + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/sequenceNumberFinal" },Value: "&FinalNumber&",DateTime: "' + dateTimeString + '"}] }}';
                    messageFinalSeq = messageFinalSeq.replace("&FinalNumber&", gv_numberInitial);
                    setTimeout(function () {
                        oSocket.send(messageFinalSeq);
                    //send qualitydone
                    var messagequalitydone = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/req/qualityResultDone",'
                    + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/req/qualityResultDone" },Value: "1",DateTime: "' + dateTimeString + '"}] }}';                
                    oSocket.send(messagequalitydone);
                    }, 2000);                    

                    var dataCaract = [
                        { "Caratteristica": "", "Valore": "" },
                       ];
                    var attModel = new sap.ui.model.json.JSONModel()
                    attModel.setData(dataCaract);
                    this.getView().setModel(attModel);
                    this.getView().byId("tbCaratteristiche").bindRows("/");
                    

                    var oDataModel = new sap.ui.model.odata.ODataModel(sURI, true);
                    var that = this;
					oDataModel.callFunction("/SetDefect", "POST",
						{
							Sfc: sfc,
                            Code : gv_defectCode

						}, null,
						function (oDataDefect, responseDefect) {
							//vanoCorrente = oDataVano.Return;
                            that.byId("sfc").setText("");
                            that.byId("material").setText("");
                            that.byId("order").setText("");                                                      
                            that.byId("primaScelta").setEnabled(false);                        
                            gv_defectCode = "";
                            that.byId("tbDifetti").clearSelection();
                            that.byId("tbDifetti").setSelectionMode(sap.ui.table.SelectionMode.None);
                            
						},
						function (oError) {

						});    
                }

                
            },
            onTerzaScelta: function (oEvent) {
                
                if (gv_defectCode == "") {
                    sap.m.MessageToast.show("Dichiarare difetto", {
                        duration: 3000
                    });
                    $(".sapMMessageToast").css("background", "#FF0000");
                } else {
                    this.byId("orderPrevious").setValue(this.byId("order").getText());
                    //Send sequence number
                    gv_numberInitial = gv_numberInitial + 1;
                    var messageInitialSeq = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/sequenceNumberInitial",'
                        + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/sequenceNumberInitial" },Value: "&InitNumber&",DateTime: "' + dateTimeString + '"}] }}';
                    messageInitialSeq = messageInitialSeq.replace("&InitNumber&", gv_numberInitial);
                    oSocket.send(messageInitialSeq);
                    //send sfc
                    var sfc = this.byId("sfc").getText();
                    var messageSfc = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/serialNumber",'
                        + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/serialNumber" },Value: "&sfc&",DateTime: "' + dateTimeString + '"}] }}';
                    messageSfc = messageSfc.replace("&sfc&", sfc);
                    oSocket.send(messageSfc);
                    //send qualità destination
                    var messageQualita = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/qualityDestination",'
                        + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/qualityDestination" },Value: "3",DateTime: "' + dateTimeString + '"}] }}';
                    oSocket.send(messageQualita);                    
                   
                    //Send final number
                    var messageFinalSeq = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/sequenceNumberFinal",'
                        + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/sequenceNumberFinal" },Value: "&FinalNumber&",DateTime: "' + dateTimeString + '"}] }}';
                    messageFinalSeq = messageFinalSeq.replace("&FinalNumber&", gv_numberInitial);
                    setTimeout(function () {
                        oSocket.send(messageFinalSeq);

                    //send qualitydone
                    var messagequalitydone = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/req/qualityResultDone",'
                    + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/req/qualityResultDone" },Value: "1",DateTime: "' + dateTimeString + '"}] }}';                
                    oSocket.send(messagequalitydone);

                    }, 2000);

                    var dataCaract = [
                        { "Caratteristica": "", "Valore": "" },
                       ];
                    var attModel = new sap.ui.model.json.JSONModel()
                    attModel.setData(dataCaract);
                    this.getView().setModel(attModel);
                    this.getView().byId("tbCaratteristiche").bindRows("/");

                    var oDataModel = new sap.ui.model.odata.ODataModel(sURI, true);
                    var that = this;
					oDataModel.callFunction("/SetDefect", "POST",
						{
							Sfc: sfc,
                            Code : gv_defectCode

						}, null,
						function (oDataDefect, responseDefect) {
							//vanoCorrente = oDataVano.Return;
                            that.byId("sfc").setText("");
                            that.byId("material").setText("");
                            that.byId("order").setText("");
                            that.byId("terzaScelta").setEnabled(false);                            
                            gv_defectCode = "";
                            that.byId("tbDifetti").clearSelection();
                            that.byId("tbDifetti").setSelectionMode(sap.ui.table.SelectionMode.None);
						},
						function (oError) {

						});  

                    
                }
                

            },
            onRaffilo: function (oEvent) {
                
                if (gv_defectCode == "") {
                    sap.m.MessageToast.show("Dichiarare difetto", {
                        duration: 3000
                    });
                    $(".sapMMessageToast").css("background", "#FF0000");
                } else {
                    this.byId("orderPrevious").setValue(this.byId("order").getText()); 
                    //Send sequence number
                    gv_numberInitial = gv_numberInitial + 1;
                    var messageInitialSeq = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/sequenceNumberInitial",'
                        + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/sequenceNumberInitial" },Value: "&InitNumber&",DateTime: "' + dateTimeString + '"}] }}';
                    messageInitialSeq = messageInitialSeq.replace("&InitNumber&", gv_numberInitial);
                    oSocket.send(messageInitialSeq);
                    //send sfc
                    var sfc = this.byId("sfc").getText();
                    var messageSfc = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/serialNumber",'
                        + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/serialNumber" },Value: "&sfc&",DateTime: "' + dateTimeString + '"}] }}';
                    messageSfc = messageSfc.replace("&sfc&", sfc);
                    oSocket.send(messageSfc);
                    //send qualità destination
                    var messageQualita = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/qualityDestination",'
                        + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/qualityDestination" },Value: "2",DateTime: "' + dateTimeString + '"}] }}';
                    oSocket.send(messageQualita);                    
                   
                    //Send final number
                    var messageFinalSeq = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/sequenceNumberFinal",'
                        + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/Results/sequenceNumberFinal" },Value: "&FinalNumber&",DateTime: "' + dateTimeString + '"}] }}';
                    messageFinalSeq = messageFinalSeq.replace("&FinalNumber&", gv_numberInitial);
                    setTimeout(function () {
                        oSocket.send(messageFinalSeq);
                    //send qualitydone
                    var messagequalitydone = '{Action: "Store",Params: {TagValues: [{TagName: { Name: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/req/qualityResultDone",'
                    + 'IsNative: true, Alias: "Channel_SCM/SCM/PLC_SCM/DataBlocksGlobal/qM/MTP/req/qualityResultDone" },Value: "1",DateTime: "' + dateTimeString + '"}] }}';                
                    oSocket.send(messagequalitydone);
                    }, 2000);

                    var dataCaract = [
                        { "Caratteristica": "", "Valore": "" },
                       ];
                    var attModel = new sap.ui.model.json.JSONModel()
                    attModel.setData(dataCaract);
                    this.getView().setModel(attModel);
                    this.getView().byId("tbCaratteristiche").bindRows("/");


                    var oDataModel = new sap.ui.model.odata.ODataModel(sURI, true);
                    var that = this;
					oDataModel.callFunction("/SetDefect", "POST",
						{
							Sfc: sfc,
                            Code : gv_defectCode

						}, null,
						function (oDataDefect, responseDefect) {
							//vanoCorrente = oDataVano.Return;
                            that.byId("sfc").setText("");
                            that.byId("material").setText("");
                            that.byId("order").setText("");                       
                            that.byId("raffilo").setEnabled(false);
                            gv_defectCode = "";
                            that.byId("tbDifetti").clearSelection();
                            that.byId("tbDifetti").setSelectionMode(sap.ui.table.SelectionMode.None);
						},
						function (oError) {

						});   

                    
                }
                

            },
            onPrintPress: function () {                
                if (this.print){ 
                sap.ui.getCore().byId("orderToprint").setValue(this.byId("orderPrevious").getValue());
                sap.ui.getCore().byId("pedana").setValue(this.byId("orderPedana").getValue());
            }
                if (!this.print || this.print == null) {    
                    this.print = sap.ui.xmlfragment("scm.finelinea.scmfinelinea.fragments.print", sap.ui.controller(                        
                        "scm.finelinea.scmfinelinea.fragments.print"), this);     
                        sap.ui.getCore().byId("orderToprint").setValue(this.byId("orderPrevious").getValue());
                sap.ui.getCore().byId("pedana").setValue(this.byId("orderPedana").getValue());                                   
                    this.getView().addDependent(this.print);                    
                }
                this.print.open();
                // this._onObjectMatched();
            },

            onNavigatePress: function (oEvent) {
                var sPath = oEvent.getParameter("row").getBindingContext().getPath(),
                    oPressata = this.getModel().getProperty(sPath);
                // console.log(sPath);
                // console.log(oProdOrd);
                var oModel = new sap.ui.model.json.JSONModel(oPressata);
                sap.ui.getCore().setModel(oModel);
                this.setViewProperty("/PressataId", oPressata.PressataId);
                this.navTo("Components", {
                    "Pressata": oPressata.PressataId
                }, false);

            },
            onExit: function () {
                if (this._oModel) {
                    this._oModel.destroy();
                    this._oModel = null;
                }
            }
        });
    });
