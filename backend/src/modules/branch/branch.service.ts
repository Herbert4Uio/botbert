import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Branch } from './schemas/branch.schema';

@Injectable()
export class BranchService {
  constructor(@InjectModel(Branch.name) private branchModel: Model<Branch>) {}

  async findAll(tenantId: string) {
    return this.branchModel.find({ tenantId: new Types.ObjectId(tenantId) }).exec();
  }

  async update(tenantId: string, id: string, data: any) {
    return this.branchModel.findOneAndUpdate(
      { _id: new Types.ObjectId(id), tenantId: new Types.ObjectId(tenantId) },
      data,
      { new: true }
    );
  }
}
