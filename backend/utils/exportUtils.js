const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

/**
 * Export leads to CSV format
 * @param {Array} leads - Array of lead objects
 * @returns {Promise<Buffer>} CSV file buffer
 */
const exportToCsv = async (leads) => {
  try {
    const csvFilePath = path.join(__dirname, '../temp', `leads-${Date.now()}.csv`);
    
    // Ensure temp directory exists
    const tempDir = path.dirname(csvFilePath);
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const csvWriter = createCsvWriter({
      path: csvFilePath,
      header: [
        { id: 'name', title: 'Name' },
        { id: 'email', title: 'Email' },
        { id: 'phone', title: 'Phone' },
        { id: 'company', title: 'Company' },
        { id: 'industry', title: 'Industry' },
        { id: 'status', title: 'Status' },
        { id: 'qualificationScore', title: 'Qualification Score' },
        { id: 'priority', title: 'Priority' },
        { id: 'assignedTo', title: 'Assigned To' },
        { id: 'budget', title: 'Budget' },
        { id: 'painPoints', title: 'Pain Points' },
        { id: 'tags', title: 'Tags' },
        { id: 'notes', title: 'Notes' },
        { id: 'createdAt', title: 'Created Date' },
        { id: 'lastContactDate', title: 'Last Contact' },
        { id: 'nextFollowUpDate', title: 'Next Follow-up' }
      ]
    });

    // Transform leads data for CSV
    const csvData = leads.map(lead => ({
      name: lead.name,
      email: lead.email || '',
      phone: lead.phone,
      company: lead.company || '',
      industry: lead.industry,
      status: lead.status,
      qualificationScore: lead.qualificationScore,
      priority: lead.priority,
      assignedTo: lead.assignedTo?.name || '',
      budget: lead.budget?.amount ? `${lead.budget.amount} ${lead.budget.currency}` : '',
      painPoints: lead.painPoints || '',
      tags: lead.tags?.join(', ') || '',
      notes: lead.notes || '',
      createdAt: lead.createdAt?.toISOString()?.split('T')[0],
      lastContactDate: lead.lastContactDate?.toISOString()?.split('T')[0] || '',
      nextFollowUpDate: lead.nextFollowUpDate?.toISOString()?.split('T')[0] || ''
    }));

    await csvWriter.writeRecords(csvData);
    
    // Read file and return buffer
    const fileBuffer = fs.readFileSync(csvFilePath);
    
    // Clean up temp file
    fs.unlinkSync(csvFilePath);
    
    return fileBuffer;
  } catch (error) {
    throw new Error(`CSV export failed: ${error.message}`);
  }
};

/**
 * Export leads to Excel format
 * @param {Array} leads - Array of lead objects
 * @returns {Promise<Buffer>} Excel file buffer
 */
const exportToExcel = async (leads) => {
  try {
    // Transform leads data for Excel
    const excelData = leads.map(lead => ({
      'Name': lead.name,
      'Email': lead.email || '',
      'Phone': lead.phone,
      'Company': lead.company || '',
      'Industry': lead.industry,
      'Status': lead.status,
      'Qualification Score': lead.qualificationScore,
      'Priority': lead.priority,
      'Assigned To': lead.assignedTo?.name || '',
      'Budget': lead.budget?.amount ? `${lead.budget.amount} ${lead.budget.currency}` : '',
      'Pain Points': lead.painPoints || '',
      'Tags': lead.tags?.join(', ') || '',
      'Notes': lead.notes || '',
      'Created Date': lead.createdAt?.toISOString()?.split('T')[0],
      'Last Contact': lead.lastContactDate?.toISOString()?.split('T')[0] || '',
      'Next Follow-up': lead.nextFollowUpDate?.toISOString()?.split('T')[0] || ''
    }));

    // Create workbook and worksheet
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(excelData);

    // Set column widths
    const columnWidths = [
      { wch: 20 }, // Name
      { wch: 25 }, // Email
      { wch: 15 }, // Phone
      { wch: 20 }, // Company
      { wch: 15 }, // Industry
      { wch: 15 }, // Status
      { wch: 12 }, // Score
      { wch: 10 }, // Priority
      { wch: 15 }, // Assigned To
      { wch: 15 }, // Budget
      { wch: 30 }, // Pain Points
      { wch: 20 }, // Tags
      { wch: 30 }, // Notes
      { wch: 12 }, // Created Date
      { wch: 12 }, // Last Contact
      { wch: 12 }  // Next Follow-up
    ];
    worksheet['!cols'] = columnWidths;

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Leads');

    // Generate buffer
    const fileBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    
    return fileBuffer;
  } catch (error) {
    throw new Error(`Excel export failed: ${error.message}`);
  }
};

/**
 * Export calls to CSV format
 * @param {Array} calls - Array of call objects
 * @returns {Promise<Buffer>} CSV file buffer
 */
const exportCallsToCsv = async (calls) => {
  try {
    const csvFilePath = path.join(__dirname, '../temp', `calls-${Date.now()}.csv`);
    
    // Ensure temp directory exists
    const tempDir = path.dirname(csvFilePath);
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const csvWriter = createCsvWriter({
      path: csvFilePath,
      header: [
        { id: 'leadName', title: 'Lead Name' },
        { id: 'company', title: 'Company' },
        { id: 'phone', title: 'Phone' },
        { id: 'status', title: 'Call Status' },
        { id: 'outcome', title: 'Outcome' },
        { id: 'duration', title: 'Duration (seconds)' },
        { id: 'qualificationScore', title: 'Qualification Score' },
        { id: 'startTime', title: 'Start Time' },
        { id: 'endTime', title: 'End Time' },
        { id: 'cost', title: 'Cost ($)' },
        { id: 'initiatedBy', title: 'Initiated By' }
      ]
    });

    // Transform calls data for CSV
    const csvData = calls.map(call => ({
      leadName: call.leadId?.name || '',
      company: call.leadId?.company || '',
      phone: call.leadId?.phone || '',
      status: call.status,
      outcome: call.outcome,
      duration: call.duration,
      qualificationScore: call.qualificationData?.score || 0,
      startTime: call.startTime?.toISOString(),
      endTime: call.endTime?.toISOString() || '',
      cost: call.cost?.toFixed(4) || '0.0000',
      initiatedBy: call.initiatedBy?.name || ''
    }));

    await csvWriter.writeRecords(csvData);
    
    // Read file and return buffer
    const fileBuffer = fs.readFileSync(csvFilePath);
    
    // Clean up temp file
    fs.unlinkSync(csvFilePath);
    
    return fileBuffer;
  } catch (error) {
    throw new Error(`Calls CSV export failed: ${error.message}`);
  }
};

module.exports = {
  exportToCsv,
  exportToExcel,
  exportCallsToCsv
};