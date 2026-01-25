import { ApplyBasicCreateCasting, DeepPartial, Model, MongooseUpdateQueryOptions, ProjectionType, QueryFilter, QueryOptions, Require_id, UpdateQuery } from "mongoose";

export abstract class DBRepo<T> {
    constructor(protected model: Model<T>) { }


    find = async(
        {
            filter = {},
            projection = {},
            options = {}
        }:
            {
                filter?: QueryFilter<T>,
                projection?: ProjectionType<T>,
                options?: QueryOptions<T>
            }
    ) => {
        const docs = await this.model.find(filter, projection, options)
        return docs
    }

    findOne = async(
        {
            filter = {},
            projection = {},
            options = {}
        }:
            {
                filter?: QueryFilter<T>,
                projection?: ProjectionType<T>,
                options?: QueryOptions<T>
            }
    ) => {
        const docs = await this.model.findOne(filter, projection, options)
        return docs
    }

    findById = async (
        {
            id = {},
            projection = {},
            options = {}
        }:
            {
                id?: any,
                projection?: ProjectionType<T>,
                options?: QueryOptions<T>
            }
    ) => {
        const doc = await this.model.findById(id, projection, options)
        return doc
    }

    create = async ({doc}: {
        doc: DeepPartial<ApplyBasicCreateCasting<Require_id<T>>>
    }) => {
        const createDoc = await this.model.create(doc)
        return createDoc
    }

    updateOne = async(
    {
        filter = {},
        update = {},
        options = {}
    }:
        {
            filter?: QueryFilter<T>,
            update?: UpdateQuery<T>,
            options?: MongooseUpdateQueryOptions<T>
        }
) => {
    const docs = await this.model.updateOne(filter, update, options)
    return docs
}

}