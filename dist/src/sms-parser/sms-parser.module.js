"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SmsParserModule = void 0;
const common_1 = require("@nestjs/common");
const ledger_module_1 = require("../ledger/ledger.module");
const sms_parser_service_1 = require("./sms-parser.service");
const sms_parser_controller_1 = require("./sms-parser.controller");
let SmsParserModule = class SmsParserModule {
};
exports.SmsParserModule = SmsParserModule;
exports.SmsParserModule = SmsParserModule = __decorate([
    (0, common_1.Module)({
        imports: [ledger_module_1.LedgerModule],
        controllers: [sms_parser_controller_1.SmsParserController],
        providers: [sms_parser_service_1.SmsParserService],
        exports: [sms_parser_service_1.SmsParserService],
    })
], SmsParserModule);
//# sourceMappingURL=sms-parser.module.js.map