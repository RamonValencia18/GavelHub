import React, { useState } from 'react';
import { AlertTriangle, BadgeCheck, Eye, EyeOff, Gavel, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useRegistro } from '../hooks/useRegistro';
import '../css/RegistroPage.css';

export const RegistroPage: React.FC = () => {
    const { cargando, errorServidor, rutaDestino, ejecutarRegistro, limpiarError } = useRegistro();

    const [nombre, setNombre] = useState('');
    const [correo, setCorreo] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [confirmarContrasena, setConfirmarContrasena] = useState('');
    const [mostrarContrasena, setMostrarContrasena] = useState(false);
    const [aceptaTerminos, setAceptaTerminos] = useState(false);

    const [errores, setErrores] = useState<{
        nombre?: string;
        correo?: string;
        contrasena?: string;
        confirmarContrasena?: string;
        terminos?: string;
    }>({});

    const tieneMinimo8 = contrasena.length >= 8;
    const tieneMayuscula = /[A-Z]/.test(contrasena);
    const tieneNumero = /[0-9]/.test(contrasena);
    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);

    const noCoinciden =
        confirmarContrasena.length > 0 && contrasena !== confirmarContrasena;

    const validarFormulario = (): boolean => {
        const nuevosErrores: typeof errores = {};

        if (!nombre.trim()) {
            nuevosErrores.nombre = 'Escribe tu nombre y apellidos.';
        }

        if (!correo.trim()) {
            nuevosErrores.correo = 'El correo electrónico es obligatorio.';
        } else if (!correoValido) {
            nuevosErrores.correo = 'Ingresa un correo electrónico válido.';
        }

        if (!tieneMinimo8 || !tieneMayuscula || !tieneNumero) {
            nuevosErrores.contrasena =
                'La contraseña debe cumplir con al menos 8 caracteres, 1 mayúscula y 1 número.';
        }

        if (!confirmarContrasena || contrasena !== confirmarContrasena) {
            nuevosErrores.confirmarContrasena =
                'Las contraseñas no coinciden. Asegúrate de escribir exactamente la misma contraseña que ingresaste arriba.';
        }

        if (!aceptaTerminos) {
            nuevosErrores.terminos =
                'Para crear tu cuenta necesitas aceptar este compromiso.';
        }

        setErrores(nuevosErrores);
        return Object.keys(nuevosErrores).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        limpiarError();

        if (!validarFormulario()) return;
        await ejecutarRegistro({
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
                            <div className="auth-brand__logo-box auth-brand__logo-box--dark"><Gavel size={20} aria-hidden="true" /></div>
                            <div>
                                <span className="auth-brand__name">GavelHub</span>
                                <span className="auth-brand__sub">Casa de subastas en línea</span>
                            </div>
                        </div>

                        <h1 className="auth-brand__headline">
                            Crea tu cuenta y empieza a ofertar.
                        </h1>
                        <p className="auth-brand__description">
                            Con una cuenta de participante puedes ofertar en los lotes abiertos, seguir
                            los que te interesan y revisar los que ganes.
                        </p>

                        <div className="auth-check-list">
                            <div className="auth-check-item">
                                <div className="auth-check-item__icon"><BadgeCheck size={17} /></div>
                                <div>
                                    <h3 className="auth-feature-card__title">Ofertas con un identificador</h3>
                                    <p className="auth-feature-card__text">
                                        En el historial público te muestras como postor, no con tu correo.
                                    </p>
                                </div>
                            </div>

                            <div className="auth-check-item">
                                <div className="auth-check-item__icon"><BadgeCheck size={17} /></div>
                                <div>
                                    <h3 className="auth-feature-card__title">Reglas claras antes de ofertar</h3>
                                    <p className="auth-feature-card__text">
                                        Cada lote muestra su precio de salida, el incremento mínimo y si tiene reserva.
                                    </p>
                                </div>
                            </div>

                            <div className="auth-check-item">
                                <div className="auth-check-item__icon"><BadgeCheck size={17} /></div>
                                <div>
                                    <h3 className="auth-feature-card__title">Seguimiento de lo que ganas</h3>
                                    <p className="auth-feature-card__text">
                                        Consulta el monto, la fecha límite de pago y la entrega de cada lote.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* COLUMNA DERECHA: FORMULARIO DE REGISTRO */}
                <section className="auth-form-panel">
                    <div>
                        <h2 className="auth-form__title">Crea tu cuenta</h2>
                        <p className="auth-form__subtitle">
                            Solo te toma un minuto.
                        </p>
                        {errorServidor && (
                            <div className="auth-field-error-box auth-field-error-box--notice">
                                <AlertTriangle size={14} />
                                <span>{errorServidor}</span>
                            </div>
                        )}

                        <form className="auth-form-body" onSubmit={handleSubmit} noValidate>
                            {/* Campo: Nombre Completo */}
                            <div>
                                <div className="auth-field__header">
                                    <label
                                        htmlFor="reg-nombre"
                                        className={`auth-field__label ${errores.nombre ? 'auth-field__label--error' : ''
                                            }`}
                                    >
                                        Nombre completo
                                    </label>
                                </div>
                                <div
                                    className={`auth-input-box auth-input-box--white ${errores.nombre ? 'auth-input-box--error' : ''
                                        }`}
                                >
                                    <span className="auth-input-box__icon"><UserRound size={16} /></span>
                                    <input
                                        id="reg-nombre"
                                        type="text"
                                        autoComplete="name"
                                        className="auth-input-box__input"
                                        placeholder="Nombre y apellidos"
                                        value={nombre}
                                        disabled={cargando}
                                        onChange={(e) => {
                                            setNombre(e.target.value);
                                            if (errores.nombre) setErrores({ ...errores, nombre: undefined });
                                        }}
                                    />
                                </div>
                                {errores.nombre && (
                                    <div className="auth-field-error-box">
                                        <AlertTriangle size={14} />
                                        <span>{errores.nombre}</span>
                                    </div>
                                )}
                            </div>

                            {/* Campo: Correo Electrónico */}
                            <div>
                                <div className="auth-field__header">
                                    <label
                                        htmlFor="reg-correo"
                                        className={`auth-field__label ${errores.correo ? 'auth-field__label--error' : ''
                                            }`}
                                    >
                                        Correo electrónico
                                    </label>
                                </div>
                                <div
                                    className={`auth-input-box auth-input-box--white ${errores.correo ? 'auth-input-box--error' : ''
                                        }`}
                                >
                                    <span className="auth-input-box__icon"><Mail size={16} /></span>
                                    <input
                                        id="reg-correo"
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
                                    {correoValido && (
                                        <BadgeCheck size={16} color="#c99a2e" />
                                    )}
                                </div>
                                {errores.correo && (
                                    <div className="auth-field-error-box">
                                        <AlertTriangle size={14} />
                                        <span>{errores.correo}</span>
                                    </div>
                                )}
                            </div>

                            {/* Campo: Contraseña */}
                            <div>
                                <div className="auth-field__header">
                                    <label
                                        htmlFor="reg-contrasena"
                                        className={`auth-field__label ${errores.contrasena ? 'auth-field__label--error' : ''
                                            }`}
                                    >
                                        Contraseña
                                    </label>
                                </div>
                                <div
                                    className={`auth-input-box auth-input-box--white ${errores.contrasena ? 'auth-input-box--error' : ''
                                        }`}
                                >
                                    <span className="auth-input-box__icon"><LockKeyhole size={16} /></span>
                                    <input
                                        id="reg-contrasena"
                                        type={mostrarContrasena ? 'text' : 'password'}
                                        autoComplete="new-password"
                                        className="auth-input-box__input"
                                        placeholder="••••••••••••••"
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

                                {/* Píldoras de validación en tiempo real */}
                                <div className="password-rules-row">
                                    <span
                                        className={`password-rule ${tieneMinimo8 ? 'password-rule--met' : ''
                                            }`}
                                    >
                                        <span className="password-rule__dot">•</span> 8+ caracteres
                                    </span>
                                    <span
                                        className={`password-rule ${tieneMayuscula ? 'password-rule--met' : ''
                                            }`}
                                    >
                                        <span className="password-rule__dot">•</span> 1 mayúscula
                                    </span>
                                    <span
                                        className={`password-rule ${tieneNumero ? 'password-rule--met' : ''
                                            }`}
                                    >
                                        <span className="password-rule__dot">•</span> 1 número
                                    </span>
                                </div>

                                {errores.contrasena && (
                                    <div className="auth-field-error-box">
                                        <AlertTriangle size={14} />
                                        <span>{errores.contrasena}</span>
                                    </div>
                                )}
                            </div>

                            {/* Campo: Confirmar Contraseña */}
                            <div>
                                <div className="auth-field__header">
                                    <label
                                        htmlFor="reg-confirmar"
                                        className={`auth-field__label ${noCoinciden || errores.confirmarContrasena
                                                ? 'auth-field__label--error'
                                                : ''
                                            }`}
                                    >
                                        Confirmar contraseña
                                    </label>
                                    {(noCoinciden || errores.confirmarContrasena) && (
                                        <span className="auth-field__hint-right auth-field__hint-right--error">
                                            No coincide
                                        </span>
                                    )}
                                </div>
                                <div
                                    className={`auth-input-box auth-input-box--white ${noCoinciden || errores.confirmarContrasena
                                            ? 'auth-input-box--error'
                                            : ''
                                        }`}
                                >
                                    <span className="auth-input-box__icon"><LockKeyhole size={16} /></span>
                                    <input
                                        id="reg-confirmar"
                                        type={mostrarContrasena ? 'text' : 'password'}
                                        autoComplete="new-password"
                                        className="auth-input-box__input"
                                        placeholder="••••••••••••••"
                                        value={confirmarContrasena}
                                        disabled={cargando}
                                        onChange={(e) => {
                                            setConfirmarContrasena(e.target.value);
                                            if (errores.confirmarContrasena)
                                                setErrores({ ...errores, confirmarContrasena: undefined });
                                        }}
                                    />
                                </div>

                                {(noCoinciden || errores.confirmarContrasena) && (
                                    <div className="auth-field-error-box">
                                        <AlertTriangle size={14} />
                                        <span>
                                            {errores.confirmarContrasena ||
                                                'Las contraseñas no coinciden. Asegúrate de escribir exactamente la misma contraseña que ingresaste arriba.'}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Aceptación de términos vinculantes */}
                            <div>
                                <label className="auth-terms-box">
                                    <input
                                        type="checkbox"
                                        checked={aceptaTerminos}
                                        disabled={cargando}
                                        onChange={(e) => {
                                            setAceptaTerminos(e.target.checked);
                                            if (errores.terminos)
                                                setErrores({ ...errores, terminos: undefined });
                                        }}
                                    />
                                    <span>
                                        Entiendo y acepto que las ofertas son vinculantes y que incumplir el
                                        pago puede causar el bloqueo definitivo de la cuenta.
                                    </span>
                                </label>
                                {errores.terminos && (
                                    <div className="auth-field-error-box">
                                        <AlertTriangle size={14} />
                                        <span>{errores.terminos}</span>
                                    </div>
                                )}
                            </div>

                            {/* Botón de envío */}
                            <button type="submit" className="auth-btn-gold" disabled={cargando}>
                                <span>
                                    {cargando ? 'Creando cuenta...' : 'Crear cuenta'}
                                </span>
                            </button>

                            <div className="auth-switch-text">
                                ¿Ya tienes cuenta?
                                <Link
                                    to="/login"
                                    state={{ from: rutaDestino }}
                                    className="auth-switch-link"
                                >
                                    Inicia sesión aquí
                                </Link>
                            </div>
                        </form>
                    </div>

                </section>
            </div>
        </div>
    );
};