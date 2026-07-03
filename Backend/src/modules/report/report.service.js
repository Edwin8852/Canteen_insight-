import salesService from '../sales/sales.service.js';
import Product from '../product/product.model.js';

class ReportService {
  async generateSalesCSV(filter, startDate, endDate) {
    const summary = await salesService.getSalesSummary(filter, startDate, endDate);
    
    // Simple CSV Generation
    let csv = `Sales Report (${filter})\n`;
    csv += `Period,${summary.period.startDate.toISOString()},${summary.period.endDate.toISOString()}\n`;
    csv += `Total Revenue,${summary.totalRevenue}\n`;
    csv += `Total Orders,${summary.totalOrders}\n\n`;
    
    csv += `Payment Method,Total Amount,Transaction Count\n`;
    summary.paymentMethodsBreakdown.forEach(method => {
      csv += `${method.paymentMethod},${method.dataValues.amount},${method.dataValues.count}\n`;
    });

    return csv;
  }

  async generateInventoryCSV() {
    const products = await Product.findAll({
      attributes: ['productName', 'availableQuantity', 'minimumStock', 'sellingPrice']
    });

    let csv = `Inventory Report\n`;
    csv += `Product Name,Available Quantity,Minimum Stock,Selling Price\n`;
    
    products.forEach(p => {
      csv += `"${p.productName}",${p.availableQuantity},${p.minimumStock},${p.sellingPrice}\n`;
    });

    return csv;
  }
}

export default new ReportService();
