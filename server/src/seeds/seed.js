require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Hub = require('../models/Hub');
const Lot = require('../models/Lot');
const Trip = require('../models/Trip');
const Exception = require('../models/Exception');
const KpiSnapshot = require('../models/KpiSnapshot');
const SensorReading = require('../models/SensorReading');
const InventoryEvent = require('../models/InventoryEvent');
const AuditEvent = require('../models/AuditEvent');

const { v4: uuidv4 } = require('uuid');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/operations-control-tower');
    console.log('Connected to MongoDB');

    // Clear all collections
    await Promise.all([
      User.deleteMany({}),
      Hub.deleteMany({}),
      Lot.deleteMany({}),
      Trip.deleteMany({}),
      Exception.deleteMany({}),
      KpiSnapshot.deleteMany({}),
      SensorReading.deleteMany({}),
      InventoryEvent.deleteMany({}),
      AuditEvent.deleteMany({})
    ]);
    console.log('Cleared existing data');

    // Create Users
    const users = await User.create([
      { name: 'Arjun Mehta', email: 'admin@octower.com', password: 'password123', role: 'admin', phone: '+91-9876543210' },
      { name: 'Priya Sharma', email: 'ops@octower.com', password: 'password123', role: 'ops_lead', phone: '+91-9876543211' },
      { name: 'Rajesh Kumar', email: 'supervisor1@octower.com', password: 'password123', role: 'hub_supervisor', phone: '+91-9876543212' },
      { name: 'Anita Desai', email: 'supervisor2@octower.com', password: 'password123', role: 'hub_supervisor', phone: '+91-9876543213' },
      { name: 'Vikram Singh', email: 'dispatcher@octower.com', password: 'password123', role: 'dispatcher', phone: '+91-9876543214' },
      { name: 'Meera Patel', email: 'quality@octower.com', password: 'password123', role: 'quality_manager', phone: '+91-9876543215' },
      { name: 'Suresh Nair', email: 'finance@octower.com', password: 'password123', role: 'finance_admin', phone: '+91-9876543216' }
    ]);
    console.log(`Created ${users.length} users`);

    // Create Hubs
    const hubs = await Hub.create([
      {
        name: 'Nashik Collection Hub',
        code: 'NSK-01',
        location: { address: 'MIDC Area, Ambad', city: 'Nashik', state: 'Maharashtra', pincode: '422010', coordinates: { lat: 20.0063, lng: 73.7804 } },
        type: 'collection',
        status: 'active',
        zones: [
          { zoneId: 'CR-1', name: 'Cold Room 1', type: 'cold_room', capacity: 500, currentLoad: 320, temperatureRange: { min: 2, max: 8 }, humidityRange: { min: 85, max: 95 }, sensors: [
            { sensorId: 'TEMP-NSK-CR1-01', type: 'temperature', status: 'online', lastReading: 4.2, lastReadingAt: new Date() },
            { sensorId: 'HUM-NSK-CR1-01', type: 'humidity', status: 'online', lastReading: 89, lastReadingAt: new Date() },
            { sensorId: 'DOOR-NSK-CR1-01', type: 'door', status: 'online', lastReading: 0, lastReadingAt: new Date() }
          ]},
          { zoneId: 'CR-2', name: 'Cold Room 2', type: 'cold_room', capacity: 300, currentLoad: 180, temperatureRange: { min: 2, max: 8 }, humidityRange: { min: 85, max: 95 }, sensors: [
            { sensorId: 'TEMP-NSK-CR2-01', type: 'temperature', status: 'warning', lastReading: 9.1, lastReadingAt: new Date() },
            { sensorId: 'HUM-NSK-CR2-01', type: 'humidity', status: 'online', lastReading: 91, lastReadingAt: new Date() }
          ]},
          { zoneId: 'DS-1', name: 'Dry Storage', type: 'dry_storage', capacity: 1000, currentLoad: 450, sensors: [] },
          { zoneId: 'STG-1', name: 'Staging Area', type: 'staging', capacity: 200, currentLoad: 75, sensors: [] },
          { zoneId: 'LD-1', name: 'Loading Dock', type: 'loading_dock', capacity: 100, currentLoad: 20, sensors: [] }
        ],
        totalCapacity: 2100,
        currentUtilization: 50,
        operatingHours: { open: '06:00', close: '22:00' },
        supervisorId: users[2]._id,
        contactPhone: '+91-253-2345678',
        metrics: { inboundToday: 24, dispatchBacklog: 8, openExceptions: 3, avgProcessingTime: 45, coldRoomHealth: 'warning' }
      },
      {
        name: 'Pune Distribution Hub',
        code: 'PUN-01',
        location: { address: 'Chakan MIDC', city: 'Pune', state: 'Maharashtra', pincode: '410501', coordinates: { lat: 18.7605, lng: 73.8626 } },
        type: 'distribution',
        status: 'active',
        zones: [
          { zoneId: 'CR-1', name: 'Cold Room 1', type: 'cold_room', capacity: 800, currentLoad: 520, temperatureRange: { min: 2, max: 8 }, humidityRange: { min: 85, max: 95 }, sensors: [
            { sensorId: 'TEMP-PUN-CR1-01', type: 'temperature', status: 'online', lastReading: 5.1, lastReadingAt: new Date() },
            { sensorId: 'HUM-PUN-CR1-01', type: 'humidity', status: 'online', lastReading: 88, lastReadingAt: new Date() }
          ]},
          { zoneId: 'CR-2', name: 'Cold Room 2', type: 'cold_room', capacity: 500, currentLoad: 290, temperatureRange: { min: 0, max: 4 }, humidityRange: { min: 90, max: 98 }, sensors: [
            { sensorId: 'TEMP-PUN-CR2-01', type: 'temperature', status: 'online', lastReading: 2.3, lastReadingAt: new Date() }
          ]},
          { zoneId: 'STG-1', name: 'Staging Area', type: 'staging', capacity: 300, currentLoad: 110, sensors: [] },
          { zoneId: 'LD-1', name: 'Loading Dock A', type: 'loading_dock', capacity: 150, currentLoad: 40, sensors: [] },
          { zoneId: 'LD-2', name: 'Loading Dock B', type: 'loading_dock', capacity: 150, currentLoad: 0, sensors: [] }
        ],
        totalCapacity: 1900,
        currentUtilization: 50,
        operatingHours: { open: '05:00', close: '23:00' },
        supervisorId: users[3]._id,
        contactPhone: '+91-20-2345678',
        metrics: { inboundToday: 36, dispatchBacklog: 12, openExceptions: 5, avgProcessingTime: 38, coldRoomHealth: 'good' }
      },
      {
        name: 'Mumbai Cold Storage',
        code: 'MUM-01',
        location: { address: 'JNPT Area, Navi Mumbai', city: 'Mumbai', state: 'Maharashtra', pincode: '400707', coordinates: { lat: 18.9502, lng: 72.9520 } },
        type: 'cold_storage',
        status: 'active',
        zones: [
          { zoneId: 'CR-1', name: 'Cold Room A', type: 'cold_room', capacity: 1200, currentLoad: 980, temperatureRange: { min: -2, max: 4 }, humidityRange: { min: 90, max: 98 }, sensors: [
            { sensorId: 'TEMP-MUM-CR1-01', type: 'temperature', status: 'online', lastReading: 1.8, lastReadingAt: new Date() }
          ]},
          { zoneId: 'CR-2', name: 'Cold Room B', type: 'cold_room', capacity: 800, currentLoad: 620, temperatureRange: { min: 2, max: 8 }, humidityRange: { min: 85, max: 95 }, sensors: [
            { sensorId: 'TEMP-MUM-CR2-01', type: 'temperature', status: 'online', lastReading: 5.5, lastReadingAt: new Date() }
          ]},
          { zoneId: 'PR-1', name: 'Processing Bay', type: 'processing', capacity: 200, currentLoad: 80, sensors: [] }
        ],
        totalCapacity: 2200,
        currentUtilization: 76,
        operatingHours: { open: '00:00', close: '23:59' },
        supervisorId: users[2]._id,
        contactPhone: '+91-22-2345678',
        metrics: { inboundToday: 18, dispatchBacklog: 4, openExceptions: 2, avgProcessingTime: 60, coldRoomHealth: 'good' }
      },
      {
        name: 'Bengaluru Processing Hub',
        code: 'BLR-01',
        location: { address: 'Electronic City Phase 2', city: 'Bengaluru', state: 'Karnataka', pincode: '560100', coordinates: { lat: 12.8399, lng: 77.6770 } },
        type: 'processing',
        status: 'active',
        zones: [
          { zoneId: 'CR-1', name: 'Cold Room 1', type: 'cold_room', capacity: 600, currentLoad: 410, temperatureRange: { min: 2, max: 8 }, sensors: [
            { sensorId: 'TEMP-BLR-CR1-01', type: 'temperature', status: 'online', lastReading: 6.2, lastReadingAt: new Date() }
          ]},
          { zoneId: 'DS-1', name: 'Dry Storage', type: 'dry_storage', capacity: 400, currentLoad: 150, sensors: [] },
          { zoneId: 'PR-1', name: 'Processing Line', type: 'processing', capacity: 300, currentLoad: 100, sensors: [] }
        ],
        totalCapacity: 1300,
        currentUtilization: 51,
        operatingHours: { open: '06:00', close: '22:00' },
        supervisorId: users[3]._id,
        contactPhone: '+91-80-2345678',
        metrics: { inboundToday: 14, dispatchBacklog: 6, openExceptions: 1, avgProcessingTime: 55, coldRoomHealth: 'good' }
      },
      {
        name: 'Hyderabad Collection Hub',
        code: 'HYD-01',
        location: { address: 'Shamshabad', city: 'Hyderabad', state: 'Telangana', pincode: '501218', coordinates: { lat: 17.2403, lng: 78.4294 } },
        type: 'collection',
        status: 'maintenance',
        zones: [
          { zoneId: 'CR-1', name: 'Cold Room 1', type: 'cold_room', capacity: 400, currentLoad: 100, temperatureRange: { min: 2, max: 8 }, sensors: [
            { sensorId: 'TEMP-HYD-CR1-01', type: 'temperature', status: 'offline', lastReading: null, lastReadingAt: new Date(Date.now() - 2 * 60 * 60 * 1000) }
          ]},
          { zoneId: 'DS-1', name: 'Dry Storage', type: 'dry_storage', capacity: 600, currentLoad: 200, sensors: [] }
        ],
        totalCapacity: 1000,
        currentUtilization: 30,
        operatingHours: { open: '06:00', close: '20:00' },
        supervisorId: users[2]._id,
        contactPhone: '+91-40-2345678',
        metrics: { inboundToday: 5, dispatchBacklog: 2, openExceptions: 4, avgProcessingTime: 70, coldRoomHealth: 'critical' }
      }
    ]);
    console.log(`Created ${hubs.length} hubs`);

    // Update user hub access
    await User.findByIdAndUpdate(users[2]._id, { hubAccess: [hubs[0]._id, hubs[2]._id, hubs[4]._id] });
    await User.findByIdAndUpdate(users[3]._id, { hubAccess: [hubs[1]._id, hubs[3]._id] });
    await User.findByIdAndUpdate(users[4]._id, { hubAccess: hubs.map(h => h._id) });

    // Create Lots
    const commodities = ['Tomatoes', 'Onions', 'Potatoes', 'Grapes', 'Mangoes', 'Bananas', 'Pomegranates', 'Capsicum', 'Green Chillies', 'Okra'];
    const farmerNames = ['Ramesh Patil', 'Sunil Jadhav', 'Ganesh More', 'Kishor Wagh', 'Deepak Shinde', 'Prakash Kulkarni', 'Sanjay Deshmukh', 'Vijay Pawar', 'Ashok Nimbalkar', 'Mahesh Bhosale'];
    const grades = ['A', 'A', 'A', 'B', 'B', 'C', 'A', 'B'];
    const statuses = ['stored', 'stored', 'stored', 'allocated', 'dispatched', 'delivered', 'intake', 'grading', 'stored', 'stored'];
    const riskLevels = ['low', 'low', 'low', 'medium', 'medium', 'high', 'low', 'critical'];
    
    const lots = [];
    for (let i = 0; i < 60; i++) {
      const hubIndex = i % hubs.length;
      const daysAgo = Math.floor(Math.random() * 7);
      const createdDate = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
      const grade = grades[i % grades.length];
      const status = statuses[i % statuses.length];
      const riskLevel = riskLevels[i % riskLevels.length];
      const commodity = commodities[i % commodities.length];
      const quantity = Math.floor(Math.random() * 500) + 50;
      
      lots.push({
        lotId: `LOT-${String(i + 1).padStart(4, '0')}`,
        hubId: hubs[hubIndex]._id,
        farmerId: `FRM-${String((i % 10) + 1).padStart(3, '0')}`,
        farmerName: farmerNames[i % farmerNames.length],
        commodity,
        variety: commodity === 'Tomatoes' ? 'Roma' : commodity === 'Grapes' ? 'Thompson Seedless' : '',
        quantity,
        unit: 'kg',
        grade,
        gradedAt: status !== 'intake' ? new Date(createdDate.getTime() + 2 * 60 * 60 * 1000) : undefined,
        gradedBy: status !== 'intake' ? users[5]._id : undefined,
        status,
        storageZone: ['stored', 'allocated'].includes(status) ? `CR-${(i % 2) + 1}` : undefined,
        buyerAllocation: ['allocated', 'dispatched', 'delivered'].includes(status) ? {
          buyerId: `BUY-${String((i % 5) + 1).padStart(3, '0')}`,
          buyerName: ['FreshMart', 'BigBasket', 'Nature\'s Basket', 'Spencer\'s', 'Metro Cash'][i % 5],
          allocatedAt: new Date(createdDate.getTime() + 4 * 60 * 60 * 1000)
        } : undefined,
        shelfLife: {
          estimatedDays: commodity === 'Tomatoes' ? 7 : commodity === 'Grapes' ? 14 : 21,
          expiresAt: new Date(Date.now() + (riskLevel === 'critical' ? 1 : riskLevel === 'high' ? 2 : riskLevel === 'medium' ? 5 : 14) * 24 * 60 * 60 * 1000),
          riskLevel
        },
        temperatureExposure: {
          totalExcursions: riskLevel === 'critical' ? 3 : riskLevel === 'high' ? 1 : 0,
          maxTemp: riskLevel === 'critical' ? 12 : 7,
          minTemp: 2,
          avgTemp: riskLevel === 'critical' ? 8 : 5
        },
        intake: {
          receivedBy: users[2]._id,
          receivedAt: createdDate,
          weight: quantity,
          notes: 'Standard intake'
        },
        dispatch: status === 'dispatched' || status === 'delivered' ? {
          dispatchedAt: new Date(createdDate.getTime() + 8 * 60 * 60 * 1000),
          dispatchedBy: users[4]._id
        } : undefined,
        handover: status === 'delivered' ? {
          deliveredAt: new Date(createdDate.getTime() + 16 * 60 * 60 * 1000),
          receivedBy: 'Warehouse Manager',
          otpVerified: true,
          condition: i % 8 === 0 ? 'rejected' : 'good'
        } : undefined,
        payoutStatus: status === 'delivered' ? (i % 8 === 0 ? 'disputed' : 'eligible') : status === 'dispatched' ? 'pending' : 'pending',
        payoutAmount: quantity * (grade === 'A' ? 45 : grade === 'B' ? 35 : 25),
        createdAt: createdDate,
        updatedAt: createdDate
      });
    }

    const createdLots = await Lot.insertMany(lots);
    console.log(`Created ${createdLots.length} lots`);

    // Create Trips
    const tripStatuses = ['scheduled', 'loading', 'in_transit', 'completed', 'delayed', 'in_transit', 'scheduled', 'completed'];
    const trips = [];
    for (let i = 0; i < 16; i++) {
      const hubIndex = i % hubs.length;
      const hoursFromNow = (i - 4) * 2;
      const planned = new Date(Date.now() + hoursFromNow * 60 * 60 * 1000);
      const status = tripStatuses[i % tripStatuses.length];
      
      const tripLots = createdLots.filter(l => l.hubId.toString() === hubs[hubIndex]._id.toString()).slice(0, 3);
      
      trips.push({
        tripId: `TRP-${String(i + 1).padStart(4, '0')}`,
        hubId: hubs[hubIndex]._id,
        driverId: `DRV-${String((i % 6) + 1).padStart(3, '0')}`,
        driverName: ['Mohan Yadav', 'Suresh Gaikwad', 'Ravi Tiwari', 'Anil Sharma', 'Prakash Joshi', 'Dinesh Verma'][i % 6],
        driverPhone: `+91-98765432${20 + i}`,
        vehicleNumber: `MH-${12 + (i % 4)}-AB-${1000 + i}`,
        vehicleType: i % 3 === 0 ? 'reefer' : i % 3 === 1 ? 'insulated' : 'mini_truck',
        reeferStatus: i % 3 === 0 ? (i % 5 === 0 ? 'malfunction' : 'active') : 'na',
        route: {
          origin: { hubId: hubs[hubIndex]._id, name: hubs[hubIndex].name },
          destination: { 
            name: ['Metro Warehouse', 'BigBasket DC', 'FreshMart Store', 'Spencer\'s Depot', 'Nature\'s Basket'][i % 5],
            address: 'Destination Address',
            coordinates: { lat: 18.5 + (Math.random() * 2), lng: 73 + (Math.random() * 5) }
          },
          estimatedDistance: 50 + Math.floor(Math.random() * 200),
          estimatedDuration: 60 + Math.floor(Math.random() * 240)
        },
        lots: tripLots.map(l => l._id),
        totalWeight: tripLots.reduce((s, l) => s + l.quantity, 0),
        totalCrates: tripLots.length,
        status,
        plannedDeparture: planned,
        actualDeparture: ['in_transit', 'completed', 'delayed'].includes(status) ? new Date(planned.getTime() + 15 * 60 * 1000) : undefined,
        plannedArrival: new Date(planned.getTime() + 4 * 60 * 60 * 1000),
        actualArrival: status === 'completed' ? new Date(planned.getTime() + 4.5 * 60 * 60 * 1000) : undefined,
        buyerId: `BUY-${String((i % 5) + 1).padStart(3, '0')}`,
        buyerName: ['FreshMart', 'BigBasket', 'Nature\'s Basket', 'Spencer\'s', 'Metro Cash'][i % 5],
        slaTarget: 240,
        slaStatus: status === 'delayed' ? 'breached' : status === 'in_transit' && i % 3 === 0 ? 'at_risk' : 'on_track',
        createdBy: users[4]._id
      });
    }

    const createdTrips = await Trip.insertMany(trips);
    console.log(`Created ${createdTrips.length} trips`);

    // Create Exceptions
    const exceptionTypes = [
      { type: 'temperature_excursion', title: 'Temperature excursion in Cold Room 2', severity: 'critical', rootCauseSuggestions: ['Compressor failure', 'Door left open', 'Power fluctuation'] },
      { type: 'vehicle_delayed', title: 'Vehicle MH-12-AB-1002 delayed beyond threshold', severity: 'high', rootCauseSuggestions: ['Traffic congestion', 'Vehicle breakdown', 'Driver unavailable'] },
      { type: 'inventory_mismatch', title: 'Inventory count mismatch in Dry Storage', severity: 'medium', rootCauseSuggestions: ['Data entry error', 'Theft', 'Misplacement'] },
      { type: 'buyer_rejection', title: 'Buyer rejected LOT-0008 at delivery', severity: 'high', rootCauseSuggestions: ['Quality degradation', 'Wrong grade', 'Temperature damage'] },
      { type: 'shelf_life_risk', title: '5 lots approaching shelf-life expiry', severity: 'high', rootCauseSuggestions: ['Slow dispatch', 'No buyer allocation', 'Storage zone issue'] },
      { type: 'door_opened_too_long', title: 'Cold Room 1 door open for 12 minutes', severity: 'medium', rootCauseSuggestions: ['Loading in progress', 'Operator error', 'Door sensor malfunction'] },
      { type: 'sensor_offline', title: 'Temperature sensor offline in HYD-01', severity: 'critical', rootCauseSuggestions: ['Battery dead', 'Network issue', 'Sensor hardware failure'] },
      { type: 'quality_override_spike', title: 'Grade override rate increased to 15%', severity: 'medium', rootCauseSuggestions: ['New operator training needed', 'SOP unclear', 'Commodity quality variation'] },
      { type: 'capacity_overload', title: 'Mumbai cold room at 95% capacity', severity: 'high', rootCauseSuggestions: ['Dispatch backlog', 'Excess intake', 'Buyer delays'] },
      { type: 'dispatch_sla_breach', title: '3 trips breached dispatch SLA today', severity: 'high', rootCauseSuggestions: ['Vehicle shortage', 'Loading delays', 'Documentation pending'] },
      { type: 'payout_blocked', title: '8 farmer payouts blocked due to disputes', severity: 'medium', rootCauseSuggestions: ['Missing handover proof', 'Quality dispute', 'Weight mismatch'] },
      { type: 'compliance_gap', title: 'Missing phytosanitary certificates for export lots', severity: 'critical', rootCauseSuggestions: ['Lab delay', 'Document not uploaded', 'Certificate expired'] }
    ];

    const exceptionStatuses = ['open', 'assigned', 'in_progress', 'open', 'assigned', 'resolved', 'open', 'in_progress', 'open', 'assigned'];
    const exceptions = [];
    
    for (let i = 0; i < exceptionTypes.length; i++) {
      const hubIndex = i % hubs.length;
      const tmpl = exceptionTypes[i];
      const status = exceptionStatuses[i % exceptionStatuses.length];
      const minutesAgo = Math.floor(Math.random() * 480) + 10;
      const createdAt = new Date(Date.now() - minutesAgo * 60 * 1000);
      const slaMinutes = tmpl.severity === 'critical' ? 30 : tmpl.severity === 'high' ? 60 : tmpl.severity === 'medium' ? 120 : 480;

      exceptions.push({
        exceptionId: `EXC-${String(i + 1).padStart(4, '0')}`,
        type: tmpl.type,
        title: tmpl.title,
        description: `Auto-detected: ${tmpl.title}. Requires immediate attention.`,
        severity: tmpl.severity,
        status,
        hubId: hubs[hubIndex]._id,
        relatedLots: createdLots.filter(l => l.hubId.toString() === hubs[hubIndex]._id.toString()).slice(0, 2).map(l => l._id),
        owner: ['assigned', 'in_progress', 'resolved'].includes(status) ? users[(i % 4) + 2]._id : undefined,
        assignedAt: ['assigned', 'in_progress', 'resolved'].includes(status) ? new Date(createdAt.getTime() + 5 * 60 * 1000) : undefined,
        source: i < 8 ? 'auto' : 'manual',
        createdBy: i < 8 ? undefined : users[1]._id,
        sla: {
          targetMinutes: slaMinutes,
          deadline: new Date(createdAt.getTime() + slaMinutes * 60 * 1000),
          breached: minutesAgo > slaMinutes,
          breachedAt: minutesAgo > slaMinutes ? new Date(createdAt.getTime() + slaMinutes * 60 * 1000) : undefined
        },
        rootCauseSuggestions: tmpl.rootCauseSuggestions,
        rootCause: status === 'resolved' ? tmpl.rootCauseSuggestions[0] : undefined,
        resolutionCode: status === 'resolved' ? 'corrective_action_taken' : undefined,
        resolutionNotes: status === 'resolved' ? 'Issue addressed and corrective measures applied' : undefined,
        resolvedAt: status === 'resolved' ? new Date() : undefined,
        resolvedBy: status === 'resolved' ? users[2]._id : undefined,
        comments: status !== 'open' ? [{
          text: 'Looking into this now',
          author: users[(i % 4) + 2]._id,
          createdAt: new Date(createdAt.getTime() + 10 * 60 * 1000)
        }] : [],
        actions: status === 'in_progress' || status === 'resolved' ? [{
          action: 'Investigation started',
          performedBy: users[(i % 4) + 2]._id,
          performedAt: new Date(createdAt.getTime() + 15 * 60 * 1000),
          notes: 'Checking on-ground situation'
        }] : [],
        escalationLevel: tmpl.severity === 'critical' && minutesAgo > slaMinutes ? 1 : 0,
        createdAt,
        updatedAt: new Date()
      });
    }

    const createdExceptions = await Exception.insertMany(exceptions);
    console.log(`Created ${createdExceptions.length} exceptions`);

    // Create KPI Snapshots (last 14 days)
    const kpiSnapshots = [];
    for (let d = 0; d < 14; d++) {
      const date = new Date(Date.now() - d * 24 * 60 * 60 * 1000);
      date.setHours(0, 0, 0, 0);
      
      for (const hub of hubs) {
        kpiSnapshots.push({
          hubId: hub._id,
          period: 'daily',
          date,
          metrics: {
            dispatchSla: 75 + Math.floor(Math.random() * 20),
            avgIntakeToDispatch: 120 + Math.floor(Math.random() * 180),
            tempExcursions: Math.floor(Math.random() * 4),
            rejectionRate: Math.random() * 8,
            totalIntake: 10 + Math.floor(Math.random() * 40),
            totalDispatched: 8 + Math.floor(Math.random() * 30),
            totalExceptions: Math.floor(Math.random() * 8),
            exceptionsResolved: Math.floor(Math.random() * 6),
            avgResolutionTime: 30 + Math.floor(Math.random() * 90),
            capacityUtilization: 30 + Math.floor(Math.random() * 60),
            payoutVisibility: 60 + Math.floor(Math.random() * 35),
            gradeAPercentage: 55 + Math.floor(Math.random() * 30),
            overrideRate: Math.random() * 12,
            complianceScore: 70 + Math.floor(Math.random() * 25)
          }
        });
      }
    }
    await KpiSnapshot.insertMany(kpiSnapshots);
    console.log(`Created ${kpiSnapshots.length} KPI snapshots`);

    // Create some inventory events
    const invEvents = [];
    for (const lot of createdLots.slice(0, 30)) {
      invEvents.push({
        lotId: lot._id,
        hubId: lot.hubId,
        eventType: 'intake',
        quantity: lot.quantity,
        performedBy: users[2]._id,
        timestamp: lot.createdAt
      });
      if (lot.status !== 'intake') {
        invEvents.push({
          lotId: lot._id,
          hubId: lot.hubId,
          eventType: 'graded',
          toZone: lot.storageZone || 'CR-1',
          performedBy: users[5]._id,
          timestamp: new Date(lot.createdAt.getTime() + 2 * 60 * 60 * 1000)
        });
      }
      if (['stored', 'allocated', 'dispatched', 'delivered'].includes(lot.status)) {
        invEvents.push({
          lotId: lot._id,
          hubId: lot.hubId,
          eventType: 'stored',
          toZone: lot.storageZone || 'CR-1',
          quantity: lot.quantity,
          performedBy: users[2]._id,
          timestamp: new Date(lot.createdAt.getTime() + 3 * 60 * 60 * 1000)
        });
      }
      if (['dispatched', 'delivered'].includes(lot.status)) {
        invEvents.push({
          lotId: lot._id,
          hubId: lot.hubId,
          eventType: 'dispatched',
          fromZone: lot.storageZone || 'CR-1',
          quantity: lot.quantity,
          performedBy: users[4]._id,
          timestamp: new Date(lot.createdAt.getTime() + 8 * 60 * 60 * 1000)
        });
      }
    }
    await InventoryEvent.insertMany(invEvents);
    console.log(`Created ${invEvents.length} inventory events`);

    console.log('\n--- Seed Complete ---');
    console.log('Login credentials:');
    console.log('  Admin:        admin@octower.com / password123');
    console.log('  Ops Lead:     ops@octower.com / password123');
    console.log('  Supervisor:   supervisor1@octower.com / password123');
    console.log('  Dispatcher:   dispatcher@octower.com / password123');
    console.log('  Quality Mgr:  quality@octower.com / password123');
    console.log('  Finance:      finance@octower.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
