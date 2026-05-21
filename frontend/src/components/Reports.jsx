import { useState } from 'react';
import jsPDF from 'jspdf';
import { Download, FileText, BarChart2, Package, Users, CheckCircle2, Loader } from 'lucide-react';
import { getDashboardStats, getAllMTBF, getAssets, getHistory, getSpareParts, getLowStockParts, getTechnicians, getWorkOrders, getUserById, getAssetById } from '../data/store';
import * as XLSX from 'xlsx';

export default function Reports() {
  const [generating, setGenerating] = useState(null);

  const generateCSV = () => {
    setGenerating('csv');
    setTimeout(() => {
      const assets = getAssets();
      let csvContent = "data:text/csv;charset=utf-8,";
      csvContent += "ID,Name,Type,Location,Status,Manufacturer,InstallDate,TotalHours\n";
      
      assets.forEach(a => {
        const row = [a.id, `"${a.name}"`, `"${a.type}"`, `"${a.location}"`, a.status, `"${a.manufacturer}"`, a.installDate, a.totalHours].join(",");
        csvContent += row + "\n";
      });

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "PMMS-Assets-Raw-Data.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setGenerating(null);
    }, 500);
  };

  const generateExecutivePDF = () => {
    setGenerating('executive');
    setTimeout(() => {
      const doc = new jsPDF();
      const stats = getDashboardStats();
      const mtbfData = getAllMTBF();
      const avgMTBF = Math.round(mtbfData.reduce((s, d) => s + d.mtbf, 0) / mtbfData.length);

      // Header
      doc.setFillColor(13, 17, 23);
      doc.rect(0, 0, 210, 40, 'F');
      doc.setFillColor(249, 115, 22);
      doc.rect(0, 38, 210, 2, 'F');
      doc.setTextColor(240, 246, 252);
      doc.setFontSize(22);
      doc.setFont(undefined, 'bold');
      doc.text('PMMS — Executive Summary Report', 20, 22);
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      doc.text('Preventive Maintenance Management System', 20, 30);
      doc.text('Generated: ' + new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }), 140, 30);

      // Summary
      doc.setTextColor(30, 30, 30);
      doc.setFontSize(14);
      doc.setFont(undefined, 'bold');
      doc.text('Dashboard Overview', 20, 55);
      doc.setLineWidth(0.5);
      doc.setDrawColor(249, 115, 22);
      doc.line(20, 58, 80, 58);

      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      const summaryData = [
        ['Total Assets', stats.totalAssets],
        ['Operational', stats.operational],
        ['Under Repair', stats.underRepair],
        ['Needs Maintenance', stats.needsMaintenance],
        ['Offline', stats.offline],
        ['Active Work Orders', stats.activeWO + stats.pendingWO],
        ['Overdue Schedules', stats.overdueSchedules],
        ['Low Stock Alerts', stats.lowStock],
        ['Average MTBF', avgMTBF + ' hours'],
      ];

      let y = 68;
      summaryData.forEach(([label, value]) => {
        doc.setTextColor(100);
        doc.text(label, 25, y);
        doc.setTextColor(30);
        doc.setFont(undefined, 'bold');
        doc.text(String(value), 100, y);
        doc.setFont(undefined, 'normal');
        y += 8;
      });

      // MTBF Table
      y += 10;
      doc.setFontSize(14);
      doc.setFont(undefined, 'bold');
      doc.setTextColor(30);
      doc.text('MTBF Analysis by Asset', 20, y);
      doc.setDrawColor(249, 115, 22);
      doc.line(20, y + 3, 90, y + 3);
      y += 12;

      doc.setFontSize(9);
      doc.setFillColor(240, 240, 240);
      doc.rect(20, y - 4, 170, 8, 'F');
      doc.setFont(undefined, 'bold');
      doc.text('Asset Name', 25, y);
      doc.text('Hours', 100, y);
      doc.text('Failures', 125, y);
      doc.text('MTBF', 150, y);
      doc.text('Rating', 170, y);
      y += 8;

      doc.setFont(undefined, 'normal');
      mtbfData.slice(0, 10).forEach(d => {
        doc.setTextColor(50);
        doc.text(d.name.substring(0, 30), 25, y);
        doc.text(d.totalHours.toLocaleString(), 100, y);
        doc.text(String(d.failures), 130, y);
        doc.setFont(undefined, 'bold');
        doc.text(d.mtbf.toLocaleString(), 150, y);
        doc.setFont(undefined, 'normal');
        doc.text(d.rating.toUpperCase(), 170, y);
        y += 7;
      });

      // Footer
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text('PMMS — Confidential | Preventive Maintenance Management System', 20, 285);
      doc.text('Page 1 of 1', 175, 285);

      doc.save('PMMS-Executive-Summary.pdf');
      setGenerating(null);
    }, 800);
  };

  const generateAssetPDF = () => {
    setGenerating('asset');
    setTimeout(() => {
      const doc = new jsPDF();
      const assets = getAssets();
      const history = getHistory();

      doc.setFillColor(13, 17, 23);
      doc.rect(0, 0, 210, 35, 'F');
      doc.setFillColor(6, 182, 212);
      doc.rect(0, 33, 210, 2, 'F');
      doc.setTextColor(240, 246, 252);
      doc.setFontSize(20);
      doc.setFont(undefined, 'bold');
      doc.text('Asset Maintenance Report', 20, 20);
      doc.setFontSize(9);
      doc.setFont(undefined, 'normal');
      doc.text('Generated: ' + new Date().toLocaleDateString(), 20, 28);

      let y = 48;
      doc.setTextColor(30);
      doc.setFontSize(9);
      doc.setFillColor(240, 240, 240);
      doc.rect(20, y - 4, 170, 8, 'F');
      doc.setFont(undefined, 'bold');
      doc.text('Asset', 25, y);
      doc.text('Type', 80, y);
      doc.text('Status', 115, y);
      doc.text('Location', 140, y);
      doc.text('Hours', 175, y);
      y += 8;

      doc.setFont(undefined, 'normal');
      assets.forEach(a => {
        if (y > 270) { doc.addPage(); y = 20; }
        doc.text(a.name.substring(0, 25), 25, y);
        doc.text(a.type, 80, y);
        doc.text(a.status.replace('_', ' '), 115, y);
        doc.text(a.location, 140, y);
        doc.text(a.totalHours.toLocaleString(), 175, y);
        y += 7;
      });

      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text('PMMS — Asset Report', 20, 285);

      doc.save('PMMS-Asset-Report.pdf');
      setGenerating(null);
    }, 800);
  };

  const generateInventoryPDF = () => {
    setGenerating('inventory');
    setTimeout(() => {
      const doc = new jsPDF();
      const parts = getSpareParts();
      const lowStock = getLowStockParts();

      doc.setFillColor(13, 17, 23);
      doc.rect(0, 0, 210, 35, 'F');
      doc.setFillColor(245, 158, 11);
      doc.rect(0, 33, 210, 2, 'F');
      doc.setTextColor(240, 246, 252);
      doc.setFontSize(20);
      doc.setFont(undefined, 'bold');
      doc.text('Spare Parts Inventory Report', 20, 20);
      doc.setFontSize(9);
      doc.setFont(undefined, 'normal');
      doc.text('Generated: ' + new Date().toLocaleDateString(), 20, 28);

      let y = 48;
      doc.setTextColor(30);

      // Low stock alert
      if (lowStock.length > 0) {
        doc.setFillColor(255, 240, 220);
        doc.rect(20, y - 4, 170, 10, 'F');
        doc.setTextColor(180, 100, 0);
        doc.setFontSize(10);
        doc.setFont(undefined, 'bold');
        doc.text('⚠ ' + lowStock.length + ' items below minimum stock level', 25, y + 2);
        y += 16;
      }

      doc.setTextColor(30);
      doc.setFontSize(9);
      doc.setFillColor(240, 240, 240);
      doc.rect(20, y - 4, 170, 8, 'F');
      doc.setFont(undefined, 'bold');
      doc.text('Part Name', 25, y);
      doc.text('Category', 80, y);
      doc.text('Qty', 115, y);
      doc.text('Min', 130, y);
      doc.text('Price', 145, y);
      doc.text('Supplier', 165, y);
      y += 8;

      doc.setFont(undefined, 'normal');
      parts.forEach(p => {
        const isLow = p.quantity <= p.minStock;
        if (isLow) doc.setTextColor(200, 50, 50);
        else doc.setTextColor(50);
        doc.text(p.name.substring(0, 25), 25, y);
        doc.text(p.category, 80, y);
        doc.text(String(p.quantity), 118, y);
        doc.text(String(p.minStock), 133, y);
        doc.text('₹' + p.unitPrice.toLocaleString(), 145, y);
        doc.text(p.supplier.substring(0, 15), 165, y);
        y += 7;
      });

      const totalValue = parts.reduce((s, p) => s + p.quantity * p.unitPrice, 0);
      y += 5;
      doc.setFont(undefined, 'bold');
      doc.setTextColor(30);
      doc.text('Total Inventory Value: ₹' + totalValue.toLocaleString(), 25, y);

      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text('PMMS — Inventory Report', 20, 285);
      doc.save('PMMS-Inventory-Report.pdf');
      setGenerating(null);
    }, 800);
  };

  const generateTechnicianPDF = () => {
    setGenerating('technician');
    setTimeout(() => {
      const doc = new jsPDF();
      const technicians = getTechnicians();
      const workOrders = getWorkOrders();
      const history = getHistory();

      doc.setFillColor(13, 17, 23);
      doc.rect(0, 0, 210, 35, 'F');
      doc.setFillColor(16, 185, 129);
      doc.rect(0, 33, 210, 2, 'F');
      doc.setTextColor(240, 246, 252);
      doc.setFontSize(20);
      doc.setFont(undefined, 'bold');
      doc.text('Technician Performance Report', 20, 20);
      doc.setFontSize(9);
      doc.setFont(undefined, 'normal');
      doc.text('Generated: ' + new Date().toLocaleDateString(), 20, 28);

      let y = 50;
      technicians.forEach(tech => {
        const techWOs = workOrders.filter(w => w.technicianId === tech.id);
        const techHistory = history.filter(h => h.technicianId === tech.id);
        const completed = techWOs.filter(w => w.status === 'completed').length;
        const avgDuration = techHistory.length > 0 ? Math.round(techHistory.reduce((s, h) => s + (h.duration || 0), 0) / techHistory.length) : 0;

        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.setTextColor(30);
        doc.text(tech.name, 25, y);
        doc.setFontSize(9);
        doc.setFont(undefined, 'normal');
        doc.setTextColor(100);
        doc.text(tech.email, 25, y + 6);
        y += 14;

        doc.text('Total Work Orders: ' + techWOs.length, 30, y);
        doc.text('Completed: ' + completed, 90, y);
        doc.text('Avg Duration: ' + avgDuration + ' min', 135, y);
        y += 6;
        doc.text('Maintenance Records: ' + techHistory.length, 30, y);
        y += 12;
        doc.setDrawColor(220);
        doc.line(20, y - 4, 190, y - 4);
      });

      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text('PMMS — Technician Report', 20, 285);
      doc.save('PMMS-Technician-Report.pdf');
      setGenerating(null);
    }, 800);
  };

  const generateExcel = () => {
    setGenerating('excel');
    setTimeout(() => {
      const assets = getAssets();
      const parts = getSpareParts();
      const wos = getWorkOrders();

      const wb = XLSX.utils.book_new();

      // Assets Sheet
      const wsAssets = XLSX.utils.json_to_sheet(assets.map(a => ({
        ID: `AST-${a.id}`, Name: a.name, Type: a.type, Status: a.status, Location: a.location, 'Install Date': a.installDate, 'Total Hours': a.totalHours
      })));
      XLSX.utils.book_append_sheet(wb, wsAssets, "Assets");

      // Spare Parts Sheet
      const wsParts = XLSX.utils.json_to_sheet(parts.map(p => ({
        ID: `PRT-${p.id}`, Name: p.name, Category: p.category, Quantity: p.quantity, 'Min Stock': p.minStock, 'Unit Price': p.unitPrice, Supplier: p.supplier
      })));
      XLSX.utils.book_append_sheet(wb, wsParts, "Spare Parts");

      // Work Orders Sheet
      const wsWO = XLSX.utils.json_to_sheet(wos.map(w => ({
        ID: `WO-${w.id}`, 'Asset ID': w.assetId, Type: w.type, Priority: w.priority, Status: w.status, 'Created At': w.createdAt, 'Completed At': w.completedAt, Notes: w.notes
      })));
      XLSX.utils.book_append_sheet(wb, wsWO, "Work Orders");

      XLSX.writeFile(wb, "PMMS-Full-Data-Export.xlsx");
      setGenerating(null);
    }, 800);
  };

  const reports = [
    {
      title: 'Executive Summary',
      desc: 'High-level overview of maintenance KPIs, MTBF metrics, asset health distribution, and critical alerts.',
      icon: <FileText size={32} />,
      color: 'var(--accent-primary)',
      bg: 'var(--accent-subtle)',
      action: generateExecutivePDF,
      key: 'executive',
    },
    {
      title: 'Asset Maintenance Report',
      desc: 'Detailed per-asset breakdown including maintenance history, operating hours, and current status.',
      icon: <BarChart2 size={32} />,
      color: 'var(--accent-secondary)',
      bg: 'var(--accent-secondary-subtle)',
      action: generateAssetPDF,
      key: 'asset',
    },
    {
      title: 'Spare Parts Inventory',
      desc: 'Complete spare parts stock listing with reorder alerts, pricing, and linked asset information.',
      icon: <Package size={32} />,
      color: 'var(--warning)',
      bg: 'var(--warning-subtle)',
      action: generateInventoryPDF,
      key: 'inventory',
    },
    {
      title: 'Technician Performance',
      desc: 'Individual technician workload analysis — tasks completed, average resolution time, and efficiency.',
      icon: <Users size={32} />,
      color: 'var(--success)',
      bg: 'var(--success-subtle)',
      action: generateTechnicianPDF,
      key: 'technician',
    },
    {
      title: 'Export Raw Data (CSV)',
      desc: 'Download all asset data in CSV format for use in Excel, PowerBI, or other external systems.',
      icon: <Download size={32} />,
      color: 'var(--info)',
      bg: 'var(--info-subtle)',
      action: generateCSV,
      key: 'csv',
      isCSV: true
    },
    {
      title: 'Export Full Database (Excel)',
      desc: 'Download all Assets, Spare Parts, and Work Orders across multiple sheets in a single .xlsx file.',
      icon: <FileText size={32} />,
      color: '#10b981',
      bg: 'rgba(16, 185, 129, 0.15)',
      action: generateExcel,
      key: 'excel',
      isExcel: true
    },
  ];

  return (
    <div className="animate-fade-in">
      <div className="section-header">
        <div>
          <h2 style={{ margin: 0 }}>Reports</h2>
          <p style={{ margin: 0 }}>Generate and download maintenance reports as PDF</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.25rem' }} className="stagger-children">
        {reports.map(r => (
          <div key={r.key} className="card glass-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '2rem 1.5rem' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: 'var(--border-radius-md)', background: r.bg, color: r.color, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
              {r.icon}
            </div>
            <h3 style={{ marginBottom: '0.5rem' }}>{r.title}</h3>
            <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', marginBottom: '1.25rem', lineHeight: 1.5 }}>{r.desc}</p>
            <button
              className="btn btn-primary w-full"
              onClick={r.action}
              disabled={generating === r.key}
              style={generating === r.key ? { opacity: 0.7, cursor: 'wait' } : {}}
            >
              {generating === r.key ? (
                <><span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} /> Generating...</>
              ) : (
                <><Download size={16} /> {r.isCSV ? 'Download CSV' : r.isExcel ? 'Download Excel' : 'Generate PDF'}</>
              )}
            </button>
          </div>
        ))}
      </div>

      {/* Quick Info */}
      <div className="card glass-panel" style={{ marginTop: '1.5rem' }}>
        <div className="flex items-center gap-3">
          <CheckCircle2 size={20} style={{ color: 'var(--success)' }} />
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Reports are generated locally</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              All PDF reports are generated in your browser and downloaded directly. No data is sent to any server.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
