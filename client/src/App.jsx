import { useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import Modal from "./components/Modal.jsx";
import ProductForm from "./components/ProductForm.jsx";
import MovementForm from "./components/MovementForm.jsx";
import SupplierForm from "./components/SupplierForm.jsx";
import { ErrorView, LoadingView } from "./components/StateViews.jsx";
import OverviewView from "./views/OverviewView.jsx";
import ProductsView from "./views/ProductsView.jsx";
import MovementsView from "./views/MovementsView.jsx";
import SuppliersView from "./views/SuppliersView.jsx";
import { useStockPilot } from "./hooks/useStockPilot.js";

const HEADINGS = {
  overview: {
    title: "Stockroom overview",
    sub: "What you hold, what it is worth, and what needs reordering.",
  },
  products: {
    title: "Products",
    sub: "Your catalogue with live stock levels, costs and reorder points.",
  },
  movements: {
    title: "Stock movements",
    sub: "Every unit in and out, with the reason it moved.",
  },
  suppliers: {
    title: "Suppliers",
    sub: "Who you buy from, what they supply, and how long delivery takes.",
  },
};

export default function App() {
  const data = useStockPilot();
  const [view, setView] = useState("overview");
  // dialog: { kind: "product-add" | "product-edit" | "movement" | "supplier-add" | "product-delete", product?, type? }
  const [dialog, setDialog] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const heading = HEADINGS[view];
  const lowStockTotal = data.stats ? data.stats.lowStockCount + data.stats.outOfStockCount : 0;

  const openMovement = (product, type = "in") => setDialog({ kind: "movement", product, type });
  const close = () => {
    setDialog(null);
    setDeleteError("");
  };

  async function confirmDelete() {
    setDeleting(true);
    setDeleteError("");
    try {
      await data.deleteProduct(dialog.product.id);
      close();
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="shell">
      <Sidebar view={view} onNavigate={setView} lowStockTotal={lowStockTotal} />

      <main className="main">
        <header className="page-head">
          <div>
            <h1>{heading.title}</h1>
            <p>{heading.sub}</p>
          </div>
          <span className="demo-chip">Demo data</span>
        </header>

        {data.loading ? (
          <LoadingView />
        ) : data.error ? (
          <ErrorView message={data.error} onRetry={data.reload} />
        ) : (
          <>
            {view === "overview" && data.stats ? (
              <OverviewView stats={data.stats} onAdjust={(product) => openMovement(product, "in")} />
            ) : null}
            {view === "products" ? (
              <ProductsView
                products={data.products}
                onAdd={() => setDialog({ kind: "product-add" })}
                onEdit={(product) => setDialog({ kind: "product-edit", product })}
                onDelete={(product) => setDialog({ kind: "product-delete", product })}
                onAdjust={(product) => openMovement(product, "out")}
              />
            ) : null}
            {view === "movements" ? (
              <MovementsView movements={data.movements} onRecord={openMovement} />
            ) : null}
            {view === "suppliers" ? (
              <SuppliersView suppliers={data.suppliers} onAdd={() => setDialog({ kind: "supplier-add" })} />
            ) : null}
          </>
        )}

        <footer className="page-foot">
          StockPilot — inventory operations dashboard. Sample inventory is shown for demonstration; connect
          MongoDB to persist real data.
        </footer>
      </main>

      {dialog?.kind === "product-add" ? (
        <Modal title="Add product" subtitle="It joins the catalogue with its opening stock recorded in the ledger." onClose={close}>
          <ProductForm suppliers={data.suppliers} onSubmit={data.createProduct} onClose={close} />
        </Modal>
      ) : null}

      {dialog?.kind === "product-edit" ? (
        <Modal title="Edit product" subtitle={dialog.product.sku} onClose={close}>
          <ProductForm
            initial={dialog.product}
            suppliers={data.suppliers}
            onSubmit={(patch) => data.updateProduct(dialog.product.id, patch)}
            onClose={close}
          />
        </Modal>
      ) : null}

      {dialog?.kind === "movement" ? (
        <Modal title="Record stock movement" subtitle="Stock levels update immediately and the entry joins the ledger." onClose={close}>
          <MovementForm
            products={data.products}
            initialProduct={dialog.product}
            initialType={dialog.type}
            onSubmit={data.recordMovement}
            onClose={close}
          />
        </Modal>
      ) : null}

      {dialog?.kind === "supplier-add" ? (
        <Modal title="Add supplier" subtitle="You can assign products to this supplier straight away." onClose={close}>
          <SupplierForm onSubmit={data.createSupplier} onClose={close} />
        </Modal>
      ) : null}

      {dialog?.kind === "product-delete" ? (
        <Modal title="Delete product?" subtitle={dialog.product.sku} onClose={close}>
          {deleteError ? <p className="form-error" role="alert">{deleteError}</p> : null}
          <p className="confirm-text">
            “{dialog.product.name}” will be removed from the catalogue. Its past stock movements stay in the
            ledger for your records.
          </p>
          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={close}>Keep product</button>
            <button type="button" className="btn btn-danger" onClick={confirmDelete} disabled={deleting}>
              {deleting ? "Deleting…" : "Delete product"}
            </button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
