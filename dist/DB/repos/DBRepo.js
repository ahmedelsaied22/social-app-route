"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DBRepo = void 0;
class DBRepo {
    model;
    constructor(model) {
        this.model = model;
    }
    find = async ({ filter = {}, projection = {}, options = {} }) => {
        const docs = await this.model.find(filter, projection, options);
        return docs;
    };
    findOne = async ({ filter = {}, projection = {}, options = {} }) => {
        const docs = await this.model.findOne(filter, projection, options);
        return docs;
    };
    findById = async ({ id = {}, projection = {}, options = {} }) => {
        const doc = await this.model.findById(id, projection, options);
        return doc;
    };
    create = async ({ doc }) => {
        const createDoc = await this.model.create(doc);
        return createDoc;
    };
    updateOne = async ({ filter = {}, update = {}, options = {} }) => {
        const docs = await this.model.updateOne(filter, update, options);
        return docs;
    };
}
exports.DBRepo = DBRepo;
