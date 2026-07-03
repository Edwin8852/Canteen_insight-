import reportService from './report.service.js';

class ReportController {
  downloadSalesReport = async (req, res, next) => {
    try {
      const { filter, startDate, endDate } = req.query;
      const csv = await reportService.generateSalesCSV(filter, startDate, endDate);
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=sales_report.csv');
      res.status(200).send(csv);
    } catch (error) {
      next(error);
    }
  };

  downloadInventoryReport = async (req, res, next) => {
    try {
      const csv = await reportService.generateInventoryCSV();
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=inventory_report.csv');
      res.status(200).send(csv);
    } catch (error) {
      next(error);
    }
  };
}

export default new ReportController();
