import React, { useState } from 'react';
import { AlertTriangle, ArrowRight, Clock3, Eye, EyeOff, Gavel, History, LockKeyhole, Mail, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../features/auth/context/AuthContext';
import { useLogin } from '../hooks/useLogin';
import '../css/LoginPage.css';

export const LoginPage: React.FC = () => {
    const { avisoSesion } = useAuth();
    const { cargando, errorServidor, rutaDestino, ejecutarLogin, limpiarError } = useLogin();

    const [correo, setCorreo] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [mostrarContrasena, setMostrarContrasena] = useState(false);

    const [errores, setErrores] = useState<{ correo?: string; contrasena?: string }>({});

    const validar = (): boolean => {
        const nuevosErrores: { correo?: string; contrasena?: string } = {};
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!correo.trim()) {
            nuevosErrores.correo = 'Escribe tu correo electrónico.';
        } else if (!emailRegex.test(correo)) {
            nuevosErrores.correo = 'Revisa el formato del correo, por ejemplo nombre@correo.com.';
        }

        if (!contrasena) {
            nuevosErrores.contrasena = 'Escribe tu contraseña.';
        }

        setErrores(nuevosErrores);
        return Object.keys(nuevosErrores).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        limpiarError();

        if (!validar()) return;

        await ejecutarLogin({
            correo: correo.trim(),
            password: contrasena,
        });
    };

    return (
        <div className="auth-wrapper">
            <div className="auth-split-card">
                {/* COLUMNA IZQUIERDA: PANEL DE MARCA */}
                <aside className="auth-brand-panel">
                    <div>
                        <div className="auth-brand__top">
                            <div className="auth-brand__logo-box"><Gavel size={20} aria-hidden="true" /></div>
                            <div>
                                <span className="auth-brand__name">GavelHub</span>
                                <span className="auth-brand__sub">Casa de subastas en línea</span>
                            </div>
                        </div>

                        <h1 className="auth-brand__headline">
                            Oferta con claridad, desde donde estés.
                        </h1>
                        <p className="auth-brand__description">
                            Sigue los lotes que te interesan, ofrece cuando la subasta esté abierta y
                            consulta el resultado de cada cierre.
                        </p>

                        <div className="auth-feature-cards">
                            <div className="auth-feature-card">
                                <div className="auth-feature-card__icon"><History size={16} aria-hidden="true" /></div>
                                <div>
                                    <h3 className="auth-feature-card__title">Historial de ofertas visible</h3>
                                    <p className="auth-feature-card__text">
                                        Cada oferta aparece con su monto y la hora en que llegó.
                                    </p>
                                </div>
                            </div>

                            <div className="auth-feature-card">
                                <div className="auth-feature-card__icon"><Clock3 size={16} aria-hidden="true" /></div>
                                <div>
                                    <h3 className="auth-feature-card__title">Cierre marcado por el servidor</h3>
                                    <p className="auth-feature-card__text">
                                        La hora de cierre es la misma para todos y no depende de tu reloj.
                                    </p>
                                </div>
                            </div>

                            <div className="auth-feature-card">
                                <div className="auth-feature-card__icon"><Trophy size={16} aria-hidden="true" /></div>
                                <div>
                                    <h3 className="auth-feature-card__title">Tus lotes ganados en un lugar</h3>
                                    <p className="auth-feature-card__text">
                                        Revisa el monto, la fecha límite de pago y el estado de la entrega.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* COLUMNA DERECHA: FORMULARIO DE INICIO DE SESIÓN */}
                <section className="auth-form-panel">
                    <div>
                        <h2 className="auth-form__title">Bienvenido de vuelta</h2>
                        <p className="auth-form__subtitle">
                            Inicia sesión para ofertar y dar seguimiento a tus lotes.
                        </p>

                        {avisoSesion && (
                            <div className="auth-field-error-box auth-field-error-box--notice">
                                <AlertTriangle size={14} />
                                <span>{avisoSesion}</span>
                            </div>
                        )}

                        {errorServidor && (
                            <div className="auth-field-error-box auth-field-error-box--notice">
                                <AlertTriangle size={14} />
                                <span>{errorServidor}</span>
                            </div>
                        )}

                        <form className="auth-form-body" onSubmit={handleSubmit} noValidate>
                            {/* Campo: Correo Electrónico */}
                            <div>
                                <div className="auth-field__header">
                                    <label
                                        htmlFor="login-correo"
                                        className={`auth-field__label ${errores.correo ? 'auth-field__label--error' : ''
                                            }`}
                                    >
                                        Correo electrónico
                                    </label>
                                </div>
                                <div
                                    className={`auth-input-box ${errores.correo ? 'auth-input-box--error' : ''
                                        }`}
                                >
                                    <span className="auth-input-box__icon"><Mail size={16} /></span>
                                    <input
                                        id="login-correo"
                                        type="email"
                                        autoComplete="email"
                                        autoCapitalize="none"
                                        spellCheck={false}
                                        className="auth-input-box__input"
                                        placeholder="nombre@correo.com"
                                        value={correo}
                                        disabled={cargando}
                                        onChange={(e) => {
                                            setCorreo(e.target.value);
                                            if (errores.correo) setErrores({ ...errores, correo: undefined });
                                        }}
                                    />
                                </div>
                                {errores.correo && (
                                    <div className="auth-field-error-box">
                                        <span><AlertTriangle size={14} /></span>
                                        <span>{errores.correo}</span>
                                    </div>
                                )}
                            </div>

                            {/* Campo: Contraseña */}
                            <div>
                                <div className="auth-field__header">
                                    <label
                                        htmlFor="login-password"
                                        className={`auth-field__label ${errores.contrasena ? 'auth-field__label--error' : ''
                                            }`}
                                    >
                                        Contraseña
                                    </label>
                                </div>
                                <div
                                    className={`auth-input-box ${errores.contrasena ? 'auth-input-box--error' : ''
                                        }`}
                                >
                                    <span className="auth-input-box__icon"><LockKeyhole size={16} /></span>
                                    <input
                                        id="login-password"
                                        type={mostrarContrasena ? 'text' : 'password'}
                                        autoComplete="current-password"
                                        className="auth-input-box__input"
                                        placeholder="••••••••••••"
                                        value={contrasena}
                                        disabled={cargando}
                                        onChange={(e) => {
                                            setContrasena(e.target.value);
                                            if (errores.contrasena)
                                                setErrores({ ...errores, contrasena: undefined });
                                        }}
                                    />
                                    <button
                                        type="button"
                                        className="auth-input-box__action"
                                        aria-label={mostrarContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                        onClick={() => setMostrarContrasena(!mostrarContrasena)}
                                    >
                                        {mostrarContrasena ? <EyeOff size={15} /> : <Eye size={15} />}
                                    </button>
                                </div>
                                {errores.contrasena && (
                                    <div className="auth-field-error-box">
                                        <AlertTriangle size={14} />
                                        <span>{errores.contrasena}</span>
                                    </div>
                                )}
                            </div>

                            {/* Botón Entrar */}
                            <button type="submit" className="auth-btn-gold" disabled={cargando}>
                                <span>{cargando ? 'Entrando...' : 'Iniciar sesión'}</span>
                                <ArrowRight size={18} aria-hidden="true" />
                            </button>

                            <div className="auth-divider">
                                <span>¿Eres nuevo en GavelHub?</span>
                            </div>

                            <Link
                                to="/registro"
                                state={{ from: rutaDestino }}
                                className="auth-btn-secondary"
                            >
                                <span>Crear una cuenta de participante</span>
                            </Link>
                        </form>
                    </div>

                </section>
            </div>
        </div>
    );
};
