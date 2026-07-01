import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Order } from './schemas/order.schema';

@Injectable()
export class OrderService {
  constructor(@InjectModel(Order.name) private orderModel: Model<Order>) {}

  async findAll(tenantId: string) {
    return this.orderModel.find({ tenantId: new Types.ObjectId(tenantId) }).populate('customerId').sort({ createdAt: -1 }).exec();
  }

  async updateStatus(tenantId: string, orderId: string, status: string) {
    return this.orderModel.findOneAndUpdate(
      { _id: new Types.ObjectId(orderId), tenantId: new Types.ObjectId(tenantId) },
      { status },
      { new: true }
    );
  }
}
