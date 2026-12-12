import { useState, useMemo } from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  Stack,
} from '@mui/material';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import './App.css';

const ORDERS_DATA = [
  {
    id: 'ORD-1041',
    date: '2026-12-10',
    customer: 'Aarav Sharma',
    category: 'Electronics',
    status: 'Completed',
    units: 2,
    amount: 1450,
  },
  {
    id: 'ORD-1040',
    date: '2026-12-09',
    customer: 'Meera Nair',
    category: 'Apparel',
    status: 'Processing',
    units: 4,
    amount: 620,
  },
  {
    id: 'ORD-1039',
    date: '2026-12-08',
    customer: 'Rohan Das',
    category: 'Home & Living',
    status: 'Pending',
    units: 1,
    amount: 480,
  },
  {
    id: 'ORD-1038',
    date: '2026-12-07',
    customer: 'Priya Sen',
    category: 'Electronics',
    status: 'Completed',
    units: 1,
    amount: 980,
  },
  {
    id: 'ORD-1037',
    date: '2026-12-05',
    customer: 'Kabir Verma',
    category: 'Books & Media',
    status: 'Cancelled',
    units: 3,
    amount: 210,
  },
  {
    id: 'ORD-1036',
    date: '2026-12-02',
    customer: 'Ananya Roy',
    category: 'Apparel',
    status: 'Completed',
    units: 5,
    amount: 890,
  },
  {
    id: 'ORD-1035',
    date: '2026-11-26',
    customer: 'Vikramjit Paul',
    category: 'Home & Living',
    status: 'Processing',
    units: 2,
    amount: 1120,
  },
  {
    id: 'ORD-1034',
    date: '2026-11-20',
    customer: 'Sneha Chatterjee',
    category: 'Electronics',
    status: 'Completed',
    units: 3,
    amount: 1840,
  },
  {
    id: 'ORD-1033',
    date: '2026-11-15',
    customer: 'Arjun Kapoor',
    category: 'Books & Media',
    status: 'Pending',
    units: 2,
    amount: 340,
  },
  {
    id: 'ORD-1032',
    date: '2026-11-10',
    customer: 'Neha Kulkarni',
    category: 'Apparel',
    status: 'Cancelled',
    units: 1,
    amount: 290,
  },
];

const STATUS_META = {
  Completed: { color: '#16a34a', bg: '#dcfce7', text: '#166534' },
  Processing: { color: '#2563eb', bg: '#dbeafe', text: '#1e40af' },
  Pending: { color: '#d97706', bg: '#fef3c7', text: '#92400e' },
  Cancelled: { color: '#dc2626', bg: '#fee2e2', text: '#991b1b' },
};

const REFERENCE_DATE = new Date('2026-12-12T23:59:59');

function App() {
  const [dateRange, setDateRange] = useState('all'); // 'all' | '7d' | '30d'
  const [category, setCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(ORDERS_DATA.map((item) => item.category)));
    return ['All', ...unique];
  }, []);

  const filteredOrders = useMemo(() => {
    return ORDERS_DATA.filter((order) => {
      const orderDate = new Date(`${order.date}T12:00:00`);
      const diffDays = (REFERENCE_DATE - orderDate) / (1000 * 60 * 60 * 24);

      if (dateRange === '7d' && diffDays > 7) return false;
      if (dateRange === '30d' && diffDays > 30) return false;
      if (category !== 'All' && order.category !== category) return false;
      if (statusFilter !== 'All' && order.status !== statusFilter) return false;

      return true;
    });
  }, [dateRange, category, statusFilter]);

  const metrics = useMemo(() => {
    const totalRevenue = filteredOrders.reduce((sum, o) => sum + o.amount, 0);
    const totalSalesUnits = filteredOrders.reduce((sum, o) => sum + o.units, 0);
    const totalOrders = filteredOrders.length;
    const uniqueCustomers = new Set(filteredOrders.map((o) => o.customer)).size;

    return {
      totalRevenue,
      totalSalesUnits,
      totalOrders,
      uniqueCustomers,
    };
  }, [filteredOrders]);

  const trendData = useMemo(() => {
    const grouped = {};
    filteredOrders.forEach((order) => {
      if (!grouped[order.date]) {
        grouped[order.date] = { date: order.date, revenue: 0, sales: 0 };
      }
      grouped[order.date].revenue += order.amount;
      grouped[order.date].sales += order.units;
    });

    return Object.values(grouped).sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredOrders]);

  const statusChartData = useMemo(() => {
    const counts = {
      Completed: 0,
      Processing: 0,
      Pending: 0,
      Cancelled: 0,
    };

    filteredOrders.forEach((order) => {
      if (counts[order.status] !== undefined) {
        counts[order.status] += 1;
      }
    });

    return Object.entries(counts)
      .filter(([, value]) => value > 0)
      .map(([name, value]) => ({
        name,
        value,
        color: STATUS_META[name].color,
      }));
  }, [filteredOrders]);

  const handleResetFilters = () => {
    setDateRange('all');
    setCategory('All');
    setStatusFilter('All');
  };

  return (
    <Box className="dashboard-root">
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            Order Management Analytics Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Monitor revenue, sales trends, order statuses, customers, and recent orders
          </Typography>
        </Box>

        {/* Filters */}
        <Paper elevation={1} sx={{ p: 2.5, mb: 3, borderRadius: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={4} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel id="date-range-label">Date Range</InputLabel>
                <Select
                  labelId="date-range-label"
                  value={dateRange}
                  label="Date Range"
                  onChange={(e) => setDateRange(e.target.value)}
                >
                  <MenuItem value="all">All Time</MenuItem>
                  <MenuItem value="7d">Last 7 Days</MenuItem>
                  <MenuItem value="30d">Last 30 Days</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={4} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel id="category-label">Category</InputLabel>
                <Select
                  labelId="category-label"
                  value={category}
                  label="Category"
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {categories.map((cat) => (
                    <MenuItem key={cat} value={cat}>
                      {cat}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={4} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel id="status-label">Order Status</InputLabel>
                <Select
                  labelId="status-label"
                  value={statusFilter}
                  label="Order Status"
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="All">All Statuses</MenuItem>
                  <MenuItem value="Completed">Completed</MenuItem>
                  <MenuItem value="Processing">Processing</MenuItem>
                  <MenuItem value="Pending">Pending</MenuItem>
                  <MenuItem value="Cancelled">Cancelled</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={3} sx={{ display: 'flex', justifyContent: { md: 'flex-end' } }}>
              <Button variant="outlined" onClick={handleResetFilters} size="medium">
                Reset Filters
              </Button>
            </Grid>
          </Grid>

          {/* Status Indicator Legend */}
          <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap sx={{ mt: 2.5 }}>
            {Object.entries(STATUS_META).map(([label, meta]) => (
              <Box key={label} sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                <span
                  className="status-dot"
                  style={{ backgroundColor: meta.color }}
                />
                <Typography variant="caption" fontWeight={600} color="text.secondary">
                  {label}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Paper>

        {/* KPI Widgets */}
        <Grid container spacing={2.5} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={1} sx={{ p: 2.5, borderRadius: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Revenue
              </Typography>
              <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5 }}>
                ${metrics.totalRevenue.toLocaleString()}
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={1} sx={{ p: 2.5, borderRadius: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Sales (Units Sold)
              </Typography>
              <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5 }}>
                {metrics.totalSalesUnits}
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={1} sx={{ p: 2.5, borderRadius: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Orders
              </Typography>
              <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5 }}>
                {metrics.totalOrders}
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={1} sx={{ p: 2.5, borderRadius: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Customers
              </Typography>
              <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5 }}>
                {metrics.uniqueCustomers}
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* Charts Row */}
        <Grid container spacing={2.5} sx={{ mb: 3 }}>
          <Grid item xs={12} md={7}>
            <Paper elevation={1} sx={{ p: 2.5, borderRadius: 2, height: '100%' }}>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Revenue / Sales Trend
              </Typography>
              {trendData.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 8, textAlign: 'center' }}>
                  No trend data for selected filters.
                </Typography>
              ) : (
                <Box sx={{ width: '100%', height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" fontSize={12} />
                      <YAxis yAxisId="left" fontSize={12} />
                      <YAxis yAxisId="right" orientation="right" fontSize={12} />
                      <Tooltip />
                      <Legend />
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="revenue"
                        name="Revenue ($)"
                        stroke="#2563eb"
                        strokeWidth={2.5}
                        dot={{ r: 4 }}
                      />
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="sales"
                        name="Sales (Units)"
                        stroke="#16a34a"
                        strokeWidth={2.5}
                        dot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </Paper>
          </Grid>

          <Grid item xs={12} md={5}>
            <Paper elevation={1} sx={{ p: 2.5, borderRadius: 2, height: '100%' }}>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Order Status Breakdown
              </Typography>
              {statusChartData.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 8, textAlign: 'center' }}>
                  No order status data for selected filters.
                </Typography>
              ) : (
                <Box sx={{ width: '100%', height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusChartData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={95}
                        label={({ name, value }) => `${name}: ${value}`}
                      >
                        {statusChartData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>

        {/* Recent Orders Widget */}
        <Paper elevation={1} sx={{ p: 2.5, borderRadius: 2 }}>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Recent Orders ({filteredOrders.length})
          </Typography>

          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell><strong>Order ID</strong></TableCell>
                  <TableCell><strong>Date</strong></TableCell>
                  <TableCell><strong>Customer</strong></TableCell>
                  <TableCell><strong>Category</strong></TableCell>
                  <TableCell align="right"><strong>Units</strong></TableCell>
                  <TableCell align="right"><strong>Amount</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                      No matching orders found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredOrders.map((order) => {
                    const meta = STATUS_META[order.status] || {
                      color: '#64748b',
                      bg: '#f1f5f9',
                      text: '#334155',
                    };

                    return (
                      <TableRow key={order.id} hover>
                        <TableCell>{order.id}</TableCell>
                        <TableCell>{order.date}</TableCell>
                        <TableCell>{order.customer}</TableCell>
                        <TableCell>{order.category}</TableCell>
                        <TableCell align="right">{order.units}</TableCell>
                        <TableCell align="right">${order.amount.toLocaleString()}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={order.status}
                            icon={
                              <span
                                className="status-dot"
                                style={{ backgroundColor: meta.color, marginLeft: 8 }}
                              />
                            }
                            sx={{
                              backgroundColor: meta.bg,
                              color: meta.text,
                              fontWeight: 600,
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Container>
    </Box>
  );
}

export default App;