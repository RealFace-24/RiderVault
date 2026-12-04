import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { deleteEchipament, fetchEchipament, updateEchipament } from "../api.js";
import { ETICHETE_STIL } from "../constants.js";
import EchipamentForm from "../components/EchipamentForm.jsx";
import styles from "./EchipamentDetaliuPage.module.css";

export default function EchipamentDetaliuPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [echipament, setEchipament] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [editing, setEditing] = useState(false);
    const [actionError, setActionError] = useState("");

    useEffect(() => {
        let ignore = false;
        fetchEchipament(id)
            .then((data) => {
                if (!ignore) {
                    setEchipament(data);
                    setError(null);
                }
            })
            .catch((err) => {
                if (!ignore) setError(err.message);
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });
        return () => {
            ignore = true;
        };
    }, [id]);

    if (loading) {
        return (
            <p className="info" data-testid="loading">
                Loading...
            </p>
        );
    }

    if (error) {
        return (
            <section className="panel">
                <p className="error" data-testid="error">
                    Could not load product: {error}
                </p>
                <Link to="/">Back to gear</Link>
            </section>
        );
    }

    const cantitate = echipament.cantitate ?? (echipament.inStoc ? 5 : 0);

    async function handleSave(changes) {
        try {
            const updated = await updateEchipament(id, changes);
            setEchipament(updated);
            setEditing(false);
            setActionError("");
        } catch (err) {
            setActionError(err.message);
            throw err;
        }
    }

    async function handleDelete() {
        try {
            await deleteEchipament(id);
            navigate("/");
        } catch (err) {
            setActionError(err.message);
        }
    }

    return (
        <section className={`panel ${styles.detail}`} data-testid="detail">
            <Link to="/" className={styles.back}>
                ← Back to gear
            </Link>

            <h2
                className={!echipament.inStoc ? styles.done : undefined}
                data-testid="detail-title"
            >
                {echipament.denumire}
            </h2>

            {editing ? (
                <EchipamentForm key={echipament.id} onAdd={handleSave} initialProduct={echipament} onCancel={() => setEditing(false)} />
            ) : <>
            <dl className={styles.fields}>
                <dt>Category</dt>
                <dd>{echipament.categorieNume ?? echipament.categorie ?? "Uncategorized"}</dd>
                <dt>Riding style</dt>
                <dd>
                    <span className={`badge badge-${echipament.stil}`}>
                        {ETICHETE_STIL[echipament.stil] ?? echipament.stil}
                    </span>
                </dd>

                <dt>Available quantity</dt>
                <dd>{echipament.inStoc ? `${cantitate} units` : "0 units (sold out)"}</dd>

                <dt>Availability</dt>
                <dd>{echipament.inStoc ? "In stock" : "Sold out"}</dd>

                <dt>Product ID</dt>
                <dd>{echipament.id}</dd>
                <dt>Price</dt>
                <dd>{Number(echipament.pret ?? 0).toFixed(2)} RON</dd>
            </dl>
            <div className={styles.actions}>
                <button type="button" className="btn" data-testid="detail-edit" onClick={() => setEditing(true)}>Edit product</button>
                <button type="button" className="btn-danger" data-testid="detail-delete" onClick={handleDelete}>Remove listing</button>
            </div>
            </>}
            {actionError && <p className="error" role="alert">{actionError}</p>}
        </section>
    );
}
