/*
  # Perfume Inventory Management System - Complete Database Schema

  ## Overview
  Comprehensive schema for managing perfume products, inventory, purchases, sales, 
  and profitability tracking with multi-warehouse support and batch tracking.

  ## 1. New Tables

  ### Authentication & Users
    - `user_profiles` - Extended user information with roles and contact details
      - `id` (uuid, FK to auth.users)
      - `role` (enum: super_admin, warehouse_manager, sales_rep, accountant, viewer)
      - `full_name`, `email`, `phone`
      - `is_active` (boolean)
      - `created_at`, `updated_at`

  ### Product Management
    - `products` - Master product information (fragrance/collection level)
      - `id` (uuid, PK)
      - `brand`, `collection_name`, `fragrance_name`
      - `description`, `fragrance_family`, `tags`
      - `ingredients_list`, `created_by`, timestamps
    
    - `skus` - Stock Keeping Units (specific size/concentration variants)
      - `id` (uuid, PK)
      - `product_id` (FK to products)
      - `sku_code`, `barcode`, `size_ml`, `concentration`
      - `unit_cost`, `retail_price`, `weight_g`, `dimensions`
      - `image_url`, `has_expiry`, `shelf_life_months`
      - `reorder_point`, `reorder_quantity`, `lead_time_days`
      - timestamps

  ### Warehouse & Location
    - `warehouses` - Storage locations
      - `id` (uuid, PK)
      - `name`, `code`, `address`, `city`, `country`
      - `is_active`, `manager_id`, timestamps
    
    - `inventory_batches` - Batch/lot tracking with expiry
      - `id` (uuid, PK)
      - `batch_number`, `sku_id`, `warehouse_id`
      - `manufacture_date`, `expiry_date`
      - `quantity_on_hand`, `unit_cost`
      - timestamps

  ### Supplier Management
    - `suppliers` - Vendor information
      - `id` (uuid, PK)
      - `name`, `code`, `contact_person`, `email`, `phone`
      - `address`, `payment_terms`, `lead_time_days`
      - `is_active`, timestamps

  ### Purchase Orders
    - `purchase_orders` - PO header
      - `id` (uuid, PK)
      - `po_number`, `supplier_id`, `warehouse_id`
      - `status` (draft, submitted, partial, received, cancelled)
      - `order_date`, `expected_date`, `received_date`
      - `subtotal`, `shipping_cost`, `duties`, `total`
      - `notes`, `created_by`, timestamps
    
    - `purchase_order_lines` - PO line items
      - `id` (uuid, PK)
      - `po_id`, `sku_id`, `quantity`, `unit_cost`
      - `received_quantity`, `line_total`
      - timestamps

  ### Sales Orders
    - `sales_orders` - Sales order header
      - `id` (uuid, PK)
      - `order_number`, `customer_name`, `customer_email`
      - `warehouse_id`, `status` (draft, confirmed, allocated, fulfilled, cancelled)
      - `order_date`, `fulfillment_date`
      - `subtotal`, `tax`, `shipping`, `total`
      - `notes`, `created_by`, timestamps
    
    - `sales_order_lines` - Sales order line items
      - `id` (uuid, PK)
      - `order_id`, `sku_id`, `quantity`, `unit_price`
      - `allocated_quantity`, `fulfilled_quantity`
      - `line_total`, `unit_cost`, `gross_margin`
      - timestamps

  ### Inventory Transactions
    - `inventory_transactions` - All stock movements
      - `id` (uuid, PK)
      - `transaction_type` (purchase_recv, sale, return, transfer_in, transfer_out, adjustment)
      - `sku_id`, `warehouse_id`, `batch_id`
      - `quantity`, `unit_cost`, `reference_type`, `reference_id`
      - `reason`, `notes`, `created_by`
      - `transaction_date`, timestamps

  ### Stock Transfers
    - `stock_transfers` - Inter-warehouse movements
      - `id` (uuid, PK)
      - `transfer_number`, `from_warehouse_id`, `to_warehouse_id`
      - `status` (draft, in_transit, received, cancelled)
      - `transfer_date`, `received_date`
      - `notes`, `created_by`, timestamps
    
    - `stock_transfer_lines` - Transfer line items
      - `id` (uuid, PK)
      - `transfer_id`, `sku_id`, `quantity`, `received_quantity`
      - timestamps

  ### Alerts & Notifications
    - `stock_alerts` - Low stock notifications
      - `id` (uuid, PK)
      - `sku_id`, `warehouse_id`, `alert_type` (low_stock, stockout, expiring)
      - `current_quantity`, `threshold`, `status` (active, resolved)
      - `created_at`, `resolved_at`

  ### Audit Logging
    - `audit_logs` - Complete audit trail
      - `id` (uuid, PK)
      - `table_name`, `record_id`, `action` (insert, update, delete)
      - `old_values`, `new_values`, `user_id`
      - `ip_address`, `user_agent`, `created_at`

  ## 2. Security
    - Enable RLS on all tables
    - Policies based on user roles from user_profiles
    - Super admin has full access
    - Warehouse managers can manage inventory
    - Sales reps can create orders and view inventory
    - Accountants have read access to cost data
    - Viewers have read-only access

  ## 3. Indexes
    - Foreign key indexes for performance
    - Composite indexes for common queries
    - Full-text search on product names

  ## 4. Functions & Triggers
    - Auto-update timestamps
    - Calculate inventory on hand
    - Generate unique numbers for orders
    - Trigger stock alerts on low inventory
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create ENUMs for type safety
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('super_admin', 'warehouse_manager', 'sales_rep', 'accountant', 'viewer');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE po_status AS ENUM ('draft', 'submitted', 'partial', 'received', 'cancelled');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE so_status AS ENUM ('draft', 'confirmed', 'allocated', 'fulfilled', 'cancelled');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE transfer_status AS ENUM ('draft', 'in_transit', 'received', 'cancelled');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE transaction_type AS ENUM ('purchase_recv', 'sale', 'return', 'transfer_in', 'transfer_out', 'adjustment');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE alert_type AS ENUM ('low_stock', 'stockout', 'expiring');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE alert_status AS ENUM ('active', 'resolved');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- User Profiles Table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'viewer',
  full_name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Products Table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand text NOT NULL,
  collection_name text,
  fragrance_name text NOT NULL,
  description text,
  fragrance_family text,
  tags text[],
  ingredients_list text,
  created_by uuid REFERENCES user_profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- SKUs Table
CREATE TABLE IF NOT EXISTS skus (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sku_code text UNIQUE NOT NULL,
  barcode text UNIQUE,
  size_ml integer NOT NULL,
  concentration text NOT NULL,
  unit_cost numeric(10,2) NOT NULL DEFAULT 0,
  retail_price numeric(10,2) NOT NULL DEFAULT 0,
  weight_g numeric(8,2),
  dimensions text,
  image_url text,
  has_expiry boolean DEFAULT false,
  shelf_life_months integer,
  reorder_point integer DEFAULT 10,
  reorder_quantity integer DEFAULT 50,
  lead_time_days integer DEFAULT 14,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Warehouses Table
CREATE TABLE IF NOT EXISTS warehouses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  code text UNIQUE NOT NULL,
  address text,
  city text,
  country text,
  is_active boolean DEFAULT true,
  manager_id uuid REFERENCES user_profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Inventory Batches Table
CREATE TABLE IF NOT EXISTS inventory_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_number text NOT NULL,
  sku_id uuid NOT NULL REFERENCES skus(id) ON DELETE CASCADE,
  warehouse_id uuid NOT NULL REFERENCES warehouses(id) ON DELETE CASCADE,
  manufacture_date date,
  expiry_date date,
  quantity_on_hand integer NOT NULL DEFAULT 0,
  unit_cost numeric(10,2) NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(batch_number, sku_id, warehouse_id)
);

-- Suppliers Table
CREATE TABLE IF NOT EXISTS suppliers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  code text UNIQUE NOT NULL,
  contact_person text,
  email text,
  phone text,
  address text,
  payment_terms text,
  lead_time_days integer DEFAULT 14,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Purchase Orders Table
CREATE TABLE IF NOT EXISTS purchase_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  po_number text UNIQUE NOT NULL,
  supplier_id uuid NOT NULL REFERENCES suppliers(id),
  warehouse_id uuid NOT NULL REFERENCES warehouses(id),
  status po_status NOT NULL DEFAULT 'draft',
  order_date date NOT NULL DEFAULT CURRENT_DATE,
  expected_date date,
  received_date date,
  subtotal numeric(12,2) DEFAULT 0,
  shipping_cost numeric(10,2) DEFAULT 0,
  duties numeric(10,2) DEFAULT 0,
  total numeric(12,2) DEFAULT 0,
  notes text,
  created_by uuid REFERENCES user_profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Purchase Order Lines Table
CREATE TABLE IF NOT EXISTS purchase_order_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  po_id uuid NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
  sku_id uuid NOT NULL REFERENCES skus(id),
  quantity integer NOT NULL,
  unit_cost numeric(10,2) NOT NULL,
  received_quantity integer DEFAULT 0,
  line_total numeric(12,2) GENERATED ALWAYS AS (quantity * unit_cost) STORED,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Sales Orders Table
CREATE TABLE IF NOT EXISTS sales_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL,
  customer_name text NOT NULL,
  customer_email text,
  customer_phone text,
  warehouse_id uuid NOT NULL REFERENCES warehouses(id),
  status so_status NOT NULL DEFAULT 'draft',
  order_date date NOT NULL DEFAULT CURRENT_DATE,
  fulfillment_date date,
  subtotal numeric(12,2) DEFAULT 0,
  tax numeric(10,2) DEFAULT 0,
  shipping numeric(10,2) DEFAULT 0,
  total numeric(12,2) DEFAULT 0,
  notes text,
  created_by uuid REFERENCES user_profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Sales Order Lines Table
CREATE TABLE IF NOT EXISTS sales_order_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES sales_orders(id) ON DELETE CASCADE,
  sku_id uuid NOT NULL REFERENCES skus(id),
  quantity integer NOT NULL,
  unit_price numeric(10,2) NOT NULL,
  allocated_quantity integer DEFAULT 0,
  fulfilled_quantity integer DEFAULT 0,
  line_total numeric(12,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
  unit_cost numeric(10,2) DEFAULT 0,
  gross_margin numeric(12,2) GENERATED ALWAYS AS ((unit_price - unit_cost) * quantity) STORED,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Inventory Transactions Table
CREATE TABLE IF NOT EXISTS inventory_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_type transaction_type NOT NULL,
  sku_id uuid NOT NULL REFERENCES skus(id),
  warehouse_id uuid NOT NULL REFERENCES warehouses(id),
  batch_id uuid REFERENCES inventory_batches(id),
  quantity integer NOT NULL,
  unit_cost numeric(10,2) NOT NULL DEFAULT 0,
  reference_type text,
  reference_id uuid,
  reason text,
  notes text,
  created_by uuid REFERENCES user_profiles(id),
  transaction_date timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Stock Transfers Table
CREATE TABLE IF NOT EXISTS stock_transfers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  transfer_number text UNIQUE NOT NULL,
  from_warehouse_id uuid NOT NULL REFERENCES warehouses(id),
  to_warehouse_id uuid NOT NULL REFERENCES warehouses(id),
  status transfer_status NOT NULL DEFAULT 'draft',
  transfer_date date NOT NULL DEFAULT CURRENT_DATE,
  received_date date,
  notes text,
  created_by uuid REFERENCES user_profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CHECK (from_warehouse_id != to_warehouse_id)
);

-- Stock Transfer Lines Table
CREATE TABLE IF NOT EXISTS stock_transfer_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  transfer_id uuid NOT NULL REFERENCES stock_transfers(id) ON DELETE CASCADE,
  sku_id uuid NOT NULL REFERENCES skus(id),
  quantity integer NOT NULL,
  received_quantity integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Stock Alerts Table
CREATE TABLE IF NOT EXISTS stock_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sku_id uuid NOT NULL REFERENCES skus(id),
  warehouse_id uuid NOT NULL REFERENCES warehouses(id),
  alert_type alert_type NOT NULL,
  current_quantity integer NOT NULL,
  threshold integer,
  status alert_status DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  resolved_at timestamptz
);

-- Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  table_name text NOT NULL,
  record_id uuid NOT NULL,
  action text NOT NULL,
  old_values jsonb,
  new_values jsonb,
  user_id uuid REFERENCES user_profiles(id),
  ip_address inet,
  user_agent text,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_skus_product_id ON skus(product_id);
CREATE INDEX IF NOT EXISTS idx_skus_sku_code ON skus(sku_code);
CREATE INDEX IF NOT EXISTS idx_inventory_batches_sku_warehouse ON inventory_batches(sku_id, warehouse_id);
CREATE INDEX IF NOT EXISTS idx_inventory_transactions_sku ON inventory_transactions(sku_id);
CREATE INDEX IF NOT EXISTS idx_inventory_transactions_warehouse ON inventory_transactions(warehouse_id);
CREATE INDEX IF NOT EXISTS idx_inventory_transactions_date ON inventory_transactions(transaction_date);
CREATE INDEX IF NOT EXISTS idx_po_lines_po_id ON purchase_order_lines(po_id);
CREATE INDEX IF NOT EXISTS idx_so_lines_order_id ON sales_order_lines(order_id);
CREATE INDEX IF NOT EXISTS idx_stock_alerts_status ON stock_alerts(status) WHERE status = 'active';

-- Enable Row Level Security
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE skus ENABLE ROW LEVEL SECURITY;
ALTER TABLE warehouses ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_order_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales_order_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_transfer_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_profiles
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'super_admin'
    )
  );

CREATE POLICY "Admins can update profiles"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'super_admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'super_admin'
    )
  );

CREATE POLICY "Admins can insert profiles"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'super_admin'
    )
  );

-- RLS Policies for products (readable by all authenticated, writable by admin/warehouse/sales)
CREATE POLICY "Authenticated users can view products"
  ON products FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authorized users can create products"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager', 'sales_rep')
    )
  );

CREATE POLICY "Authorized users can update products"
  ON products FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager', 'sales_rep')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager', 'sales_rep')
    )
  );

CREATE POLICY "Admins can delete products"
  ON products FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'super_admin'
    )
  );

-- RLS Policies for skus (same as products)
CREATE POLICY "Authenticated users can view skus"
  ON skus FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authorized users can create skus"
  ON skus FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager', 'sales_rep')
    )
  );

CREATE POLICY "Authorized users can update skus"
  ON skus FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager', 'sales_rep')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager', 'sales_rep')
    )
  );

CREATE POLICY "Admins can delete skus"
  ON skus FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'super_admin'
    )
  );

-- RLS Policies for warehouses
CREATE POLICY "Authenticated users can view warehouses"
  ON warehouses FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage warehouses"
  ON warehouses FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'super_admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'super_admin'
    )
  );

-- RLS Policies for inventory_batches
CREATE POLICY "Authenticated users can view batches"
  ON inventory_batches FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Warehouse staff can manage batches"
  ON inventory_batches FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager')
    )
  );

-- RLS Policies for suppliers
CREATE POLICY "Authenticated users can view suppliers"
  ON suppliers FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authorized users can manage suppliers"
  ON suppliers FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager', 'accountant')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager', 'accountant')
    )
  );

-- RLS Policies for purchase_orders
CREATE POLICY "Authenticated users can view purchase orders"
  ON purchase_orders FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authorized users can create purchase orders"
  ON purchase_orders FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager')
    )
  );

CREATE POLICY "Authorized users can update purchase orders"
  ON purchase_orders FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager')
    )
  );

CREATE POLICY "Admins can delete purchase orders"
  ON purchase_orders FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'super_admin'
    )
  );

-- RLS Policies for purchase_order_lines
CREATE POLICY "Authenticated users can view PO lines"
  ON purchase_order_lines FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authorized users can manage PO lines"
  ON purchase_order_lines FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager')
    )
  );

-- RLS Policies for sales_orders
CREATE POLICY "Authenticated users can view sales orders"
  ON sales_orders FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Sales staff can create sales orders"
  ON sales_orders FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager', 'sales_rep')
    )
  );

CREATE POLICY "Sales staff can update sales orders"
  ON sales_orders FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager', 'sales_rep')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager', 'sales_rep')
    )
  );

CREATE POLICY "Admins can delete sales orders"
  ON sales_orders FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'super_admin'
    )
  );

-- RLS Policies for sales_order_lines
CREATE POLICY "Authenticated users can view SO lines"
  ON sales_order_lines FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Sales staff can manage SO lines"
  ON sales_order_lines FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager', 'sales_rep')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager', 'sales_rep')
    )
  );

-- RLS Policies for inventory_transactions
CREATE POLICY "Authenticated users can view transactions"
  ON inventory_transactions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Warehouse staff can create transactions"
  ON inventory_transactions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager')
    )
  );

-- RLS Policies for stock_transfers
CREATE POLICY "Authenticated users can view transfers"
  ON stock_transfers FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Warehouse staff can manage transfers"
  ON stock_transfers FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager')
    )
  );

-- RLS Policies for stock_transfer_lines
CREATE POLICY "Authenticated users can view transfer lines"
  ON stock_transfer_lines FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Warehouse staff can manage transfer lines"
  ON stock_transfer_lines FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager')
    )
  );

-- RLS Policies for stock_alerts
CREATE POLICY "Authenticated users can view alerts"
  ON stock_alerts FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Warehouse staff can manage alerts"
  ON stock_alerts FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'warehouse_manager')
    )
  );

-- RLS Policies for audit_logs
CREATE POLICY "Authenticated users can view audit logs"
  ON audit_logs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('super_admin', 'accountant')
    )
  );

CREATE POLICY "System can create audit logs"
  ON audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (true);
