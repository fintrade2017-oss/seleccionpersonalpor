/* ==========================================================================
   Takyma Investment Pioneer - Tatiana Digital Assistant
   Modo actual: Local (100% autónomo sin servidor, listo para hosting estático).
   Preparado para futura conexión con API de IA, ATS o CRM vía
   window.TATIANA_BOT_CONFIG.
   ========================================================================== */

(function () {
    'use strict';

    var DEFAULT_CONFIG = {
        assistantName: 'Tatiana',
        avatarPath: 'images/guapa.png',
        context: 'site', // 'site' | 'portal'
        mode: 'local', // 'local' | 'api' (futuro)
        apiEndpoint: null, // Ej. '/api/tatiana-chat' cuando se conecte una IA externa
        autoTeaserDelayMs: 2500,
        channels: {
            email: 'info@takymainvestment.com',
            recruitingEmail: 'recruiting@takyma-pioneer.com',
            siteUrl: 'https://webtakinves.netlify.app/',
            porcadaUrl: 'https://porcada-sactuary-web.netlify.app/',
            recruitmentPortalUrl: 'https://seleccionpersonalpor.netlify.app/',
            whatsapp: null
        }
    };

    var USER_CONFIG = window.TATIANA_BOT_CONFIG || {};
    var CONFIG = {
        assistantName: USER_CONFIG.assistantName || DEFAULT_CONFIG.assistantName,
        avatarPath: USER_CONFIG.avatarPath || DEFAULT_CONFIG.avatarPath,
        context: USER_CONFIG.context || DEFAULT_CONFIG.context,
        mode: USER_CONFIG.mode || DEFAULT_CONFIG.mode,
        apiEndpoint: USER_CONFIG.apiEndpoint || DEFAULT_CONFIG.apiEndpoint,
        autoTeaserDelayMs: typeof USER_CONFIG.autoTeaserDelayMs === 'number'
            ? USER_CONFIG.autoTeaserDelayMs
            : DEFAULT_CONFIG.autoTeaserDelayMs,
        channels: Object.assign({}, DEFAULT_CONFIG.channels, USER_CONFIG.channels || {})
    };

    var SUPPORTED_LANGS = ['es', 'en', 'ru', 'zh'];

    var I18N = {
        es: {
            subtitle: 'Asistente · Takyma Investment Pioneer',
            portalSubtitle: 'Asistente · Portal de Reclutamiento Takyma',
            teaser: 'Hola, soy <strong>Tatiana</strong>. Bienvenido a Takyma. ¿Consultas por inversiones o por nuestras <strong>ofertas de empleo</strong>?',
            portalTeaser: 'Hola, soy <strong>Tatiana</strong>. Bienvenido al <strong>Portal de Reclutamiento</strong>. ¿Te ayudo con nuestras vacantes o a evaluar tu perfil?',
            welcome: '<p>¡Bienvenido a <strong>Takyma Investment Pioneer</strong>! Soy <strong>Tatiana</strong>, su asistente digital.</p><p>Puedo darle la bienvenida e informarle sobre nuestra firma patrimonial en Panamá, el proyecto <strong>Porcada Sanctuary</strong>, contacto corporativo y nuestras <strong>ofertas de empleo</strong> y procesos de selección.</p>',
            portalWelcome: '<p>¡Bienvenido al <strong>Portal de Reclutamiento de Takyma Investment Pioneer</strong>! Soy <strong>Tatiana</strong>, su asistente de talento.</p><p>Puedo orientarle sobre las <strong>4 áreas y 19 perfiles</strong> del portal, comprobar si su trayectoria encaja con las vacantes solicitadas, agradecer y orientar a cada postulante, o informarle sobre <strong>Takyma</strong> y <strong>Porcada Sanctuary</strong>.</p>',
            placeholder: 'Escribe tu consulta o perfil aquí...',
            powered: 'Tatiana · Takyma Investment Pioneer',
            resetTitle: 'Reiniciar conversación',
            closeTitle: 'Cerrar chat',
            openAria: 'Abrir asistente virtual Tatiana',
            sendAria: 'Enviar mensaje',
            quickTopics: [
                { id: 'about', label: 'Sobre Takyma' },
                { id: 'porcada', label: 'Porcada Sanctuary' },
                { id: 'careers', label: 'Ofertas de Empleo' },
                { id: 'candidate_screen', label: 'Evaluar mi Perfil' },
                { id: 'structure', label: 'Estructura Legal' },
                { id: 'contact', label: 'Contacto' }
            ],
            portalQuickTopics: [
                { id: 'candidate_screen', label: 'Evaluar mi Perfil' },
                { id: 'careers', label: 'Áreas y Vacantes' },
                { id: 'career_departments', label: 'Requisitos RRHH' },
                { id: 'about', label: 'Sobre Takyma' },
                { id: 'porcada', label: 'Porcada Sanctuary' },
                { id: 'contact', label: 'Contacto RRHH' }
            ],
            responses: {
                about: {
                    html: '<p><strong>Takyma Investment Pioneer</strong>, con sede en <strong>Panamá</strong>, es una firma patrimonial de inversión inmobiliaria especializada en el sector hotelero global de lujo.</p><ul><li><strong>Creación de valor activo:</strong> revalorización de activos hoteleros (upgrading de 3★ a 4★ y 5★) y desarrollos de impacto.</li><li><strong>Excelencia operativa:</strong> gestión diaria delegada en Cadenas Hoteleras Internacionales (CHI) líderes.</li><li><strong>Visión generacional:</strong> capital privado protegido bajo arquitectura corporativa panameña.</li></ul>',
                    actions: [
                        { type: 'section', target: 'about', label: 'Ver Sobre Nosotros' },
                        { type: 'intent', target: 'porcada', label: 'Ver Porcada Sanctuary' }
                    ]
                },
                structure: {
                    html: '<p>Nuestra arquitectura combina solidez jurídica y control estratégico:</p><ul><li><strong>Jurisdicción Panamá (S.A.):</strong> flexibilidad operativa y privacidad patrimonial.</li><li><strong>Segregación en SPVs:</strong> cada activo o desarrollo se aísla legalmente para proteger el holding central.</li><li><strong>Gobernanza y Supervisión:</strong> acuerdos de gestión con KPIs financieros estrictos y control fiduciario.</li></ul>',
                    actions: [
                        { type: 'section', target: 'legal-structure', label: 'Ver Estructura Legal' },
                        { type: 'section', target: 'operational-architecture', label: 'Arquitectura Operativa' }
                    ]
                },
                porcada: {
                    html: '<p><strong>Porcada Sanctuary</strong> es nuestro proyecto insignia en <strong>Isla La Porcada, Pacífico panameño</strong>:</p><ul><li><strong>347 hectáreas</strong> de manglares y <strong>13 km de playa virgen</strong>.</li><li><strong>Boutique Hotel de 100 Suites</strong> + <strong>50 Villas de Playa</strong> + <strong>50 Villas sobre el Mar</strong>.</li><li><strong>Pista privada de jets</strong> y <strong>marina de yates de lujo</strong>.</li></ul>',
                    actions: [
                        { type: 'external', url: CONFIG.channels.porcadaUrl, label: 'Visitar Porcada Sanctuary' },
                        { type: 'intent', target: 'careers', label: 'Vacantes del Proyecto' }
                    ]
                },
                careers: {
                    html: '<p>¡Gracias por su interés en formar parte de <strong>Takyma Investment Pioneer</strong> y <strong>Porcada Sanctuary</strong>!</p><p>Cuando publicamos nuestras convocatorias activas, todas las vacantes se gestionan a través de nuestro <strong>Portal de Reclutamiento</strong> en <strong>4 áreas estratégicas</strong> (19 perfiles especializados):</p><ul><li><strong>Comercial &amp; Relaciones:</strong> Head of Sales, Relationship Directors (Europa, N. América, MENA &amp; Asia, LATAM), Concierge Member Experience, IRO Regional.</li><li><strong>Marketing &amp; Marca:</strong> CMO, Brand Strategist, Content Creator Bilingüe, Event Manager · Salones Privados.</li><li><strong>Compliance &amp; Riesgos:</strong> MLRO, KYC / AML Officer (FATCA/CRS), Due Diligence Analyst.</li><li><strong>Operaciones &amp; Soporte:</strong> Sales Ops, CRM Manager, Data Analyst BI, Coordinador Bilingüe ES/EN, Executive Assistant.</li></ul><p>¿Desea comprobar si su perfil encaja o consultar directamente las ofertas publicadas?</p>',
                    actions: [
                        { type: 'intent', target: 'candidate_screen', label: 'Evaluar si mi perfil encaja' },
                        { type: 'external', url: CONFIG.channels.recruitmentPortalUrl, label: 'Abrir Portal de Reclutamiento' },
                        { type: 'intent', target: 'career_departments', label: 'Requisitos y contacto RRHH' }
                    ]
                },
                career_departments: {
                    html: '<p>Nuestros procesos buscan perfiles con experiencia acreditada en banca privada / UHNWI, inversión inmobiliaria hotelera de ultralujo, compliance financiero internacional o dirección de operaciones y marketing bilingüe.</p><p>Canal oficial de selección: <strong>' + CONFIG.channels.recruitingEmail + '</strong></p><p>Si su perfil corresponde a otra especialidad distinta a estos perfiles, también puede usar nuestra evaluación rápida para recibir orientación inmediata.</p>',
                    actions: [
                        { type: 'intent', target: 'candidate_screen', label: 'Comprobar encaje de perfil' },
                        { type: 'external', url: CONFIG.channels.recruitmentPortalUrl, label: 'Ir al Portal de Reclutamiento' }
                    ]
                },
                career_match: {
                    html: '<p>Su especialidad se alinea con una de las áreas estratégicas contempladas en el <strong>Portal de Reclutamiento de Takyma</strong>.</p><p>Le invito a revisar la descripción completa de la vacante y sus requisitos en el portal oficial, o a completar nuestra validación rápida para dirigir su candidatura a <strong>' + CONFIG.channels.recruitingEmail + '</strong>.</p>',
                    actions: [
                        { type: 'external', url: CONFIG.channels.recruitmentPortalUrl, label: 'Ver ofertas en el Portal' },
                        { type: 'intent', target: 'candidate_screen', label: 'Validar y enviar candidatura' }
                    ]
                },
                candidate_screen: {
                    html: '<p>Con mucho gusto reviso si su trayectoria coincide con los perfiles solicitados por <strong>Takyma Investment Pioneer</strong>. Complete estos datos breves:</p>',
                    showCandidateForm: true
                },
                candidate_nomatch: {
                    html: '<p><strong>Muchas gracias por su interés en Takyma Investment Pioneer</strong> y por el tiempo que nos ha dedicado.</p><p>Tras revisar su consulta, le informamos con total cordialidad de que en esta fase nuestras ofertas de empleo están enfocadas exclusivamente en perfiles ejecutivos y especializados de <strong>Comercial &amp; Capital Introduction, Marketing de Lujo, Compliance (AML/KYC/Due Diligence) y Operaciones/Soporte Corporativo</strong>, por lo que actualmente su perfil no encaja en las posiciones solicitadas.</p><p>Le agradecemos sinceramente su postulación, le deseamos el mayor éxito profesional y le invitamos a consultar periódicamente nuestro <strong>Portal de Reclutamiento</strong> por si en futuras etapas de expansión se abren vacantes acordes a su experiencia.</p>',
                    actions: [
                        { type: 'external', url: CONFIG.channels.recruitmentPortalUrl, label: 'Consultar Portal de Reclutamiento' },
                        { type: 'intent', target: 'about', label: 'Conocer Takyma' }
                    ]
                },
                contact: {
                    html: '<p>Estaré encantada de conectarle con el equipo de <strong>Takyma Investment Pioneer</strong>:</p><ul><li>Consultas institucionales e inversión: <strong>' + CONFIG.channels.email + '</strong></li><li>Talento y ofertas de empleo: <strong>' + CONFIG.channels.recruitingEmail + '</strong></li><li>Sede: Avenida Balboa, Ciudad de Panamá · +507 123-4567</li></ul><p>Puede preparar su mensaje directamente aquí debajo:</p>',
                    showContactForm: true
                },
                fallback: {
                    html: '<p>Gracias por escribirme. Soy <strong>Tatiana</strong> y puedo ayudarle con información sobre <strong>Takyma Investment Pioneer</strong>, su <strong>estructura patrimonial</strong>, el proyecto <strong>Porcada Sanctuary</strong>, o nuestras <strong>ofertas de empleo y candidaturas</strong>.</p><p>También puede escribirnos directamente a <strong>' + CONFIG.channels.email + '</strong> o consultar nuestras vacantes en el Portal de Reclutamiento.</p>',
                    actions: [
                        { type: 'intent', target: 'careers', label: 'Ofertas de Empleo' },
                        { type: 'intent', target: 'candidate_screen', label: 'Evaluar mi Perfil' },
                        { type: 'intent', target: 'contact', label: 'Contacto Directo' }
                    ]
                }
            },
            form: {
                namePlaceholder: 'Su nombre completo',
                interestOptions: [
                    { value: 'general', label: 'Información corporativa / Alianzas' },
                    { value: 'investment', label: 'Inversión hotelera / Porcada Sanctuary' },
                    { value: 'careers', label: 'Consulta sobre ofertas de empleo' }
                ],
                messagePlaceholder: 'Escriba brevemente su consulta...',
                submitLabel: 'Preparar solicitud por correo',
                sentConfirm: 'Se ha abierto su gestor de correo dirigido a <strong>{email}</strong>. Si lo prefiere, puede escribir directamente a <strong>{email}</strong>.',
                defaultMsg: 'Me gustaría recibir información institucional de Takyma Investment Pioneer.'
            },
            candidateForm: {
                namePlaceholder: 'Su nombre y apellidos',
                areaLabel: 'Área de experiencia',
                areaOptions: [
                    { value: 'comercial', label: 'Comercial / Captación UHNWI / Concierge' },
                    { value: 'marketing', label: 'Marketing de Lujo / Branding / Eventos' },
                    { value: 'compliance', label: 'Compliance / AML / KYC / Due Diligence' },
                    { value: 'soporte', label: 'Operaciones / CRM / BI / Asistente Ejecutivo' },
                    { value: 'other', label: 'Otro perfil (hostelería operativa, obra, técnico, general...)' }
                ],
                levelOptions: [
                    { value: 'senior_bilingual', label: 'Experiencia sólida (+3 años) e idiomas ES/EN' },
                    { value: 'mid_single', label: 'Experiencia media o sin dominio bilingüe ES/EN' },
                    { value: 'none', label: 'Sin experiencia previa en estas áreas' }
                ],
                notesPlaceholder: 'Indique brevemente su puesto actual o especialidad...',
                submitLabel: 'Comprobar compatibilidad',
                matchHtml: '<p>¡Excelente, <strong>{name}</strong>! Su perfil en <strong>{area}</strong> coincide con las líneas estratégicas de selección de <strong>Takyma Investment Pioneer</strong>.</p><p>Le animo a consultar los detalles en el <strong>Portal de Reclutamiento</strong> y enviar su CV a <strong>{email}</strong>.</p>',
                noMatchHtml: '<p><strong>Muchas gracias, {name}, por su interés en Takyma Investment Pioneer</strong> y por tomarse el tiempo de compartir su perfil con nosotros.</p><p>En esta etapa nuestras vacantes abiertas requieren perfiles muy específicos dentro de nuestras áreas de Comercial UHNWI, Marketing de Lujo, Compliance (AML/KYC/Due Diligence) u Operaciones Ejecutivas con experiencia consolidada, por lo que lamentablemente en este momento su candidatura no encaja con los perfiles solicitados.</p><p>Agradecemos de corazón su postulación, le deseamos mucho éxito en sus próximos proyectos profesionales y le invitamos a revisar futuras convocatorias en nuestro Portal de Reclutamiento.</p>',
                sendCvLabel: 'Preparar envío de CV por correo',
                openPortalLabel: 'Abrir Portal de Reclutamiento',
                cvSentConfirm: 'Se ha preparado el correo de candidatura dirigido a <strong>{email}</strong>. Adjunte su CV en el mensaje antes de enviarlo.'
            }
        },
        en: {
            subtitle: 'Assistant · Takyma Investment Pioneer',
            portalSubtitle: 'Assistant · Takyma Recruitment Portal',
            teaser: 'Hello, I am <strong>Tatiana</strong>. Welcome to Takyma. Ask me about investments or our <strong>job openings</strong>.',
            portalTeaser: 'Hello, I am <strong>Tatiana</strong>. Welcome to the <strong>Recruitment Portal</strong>. Would you like to check our roles or your profile fit?',
            welcome: '<p>Welcome to <strong>Takyma Investment Pioneer</strong>! I am <strong>Tatiana</strong>, your digital assistant.</p><p>I can guide you through our Panama-based hospitality investment firm, <strong>Porcada Sanctuary</strong>, corporate contact, and our <strong>career opportunities &amp; recruitment process</strong>.</p>',
            portalWelcome: '<p>Welcome to the <strong>Takyma Investment Pioneer Recruitment Portal</strong>! I am <strong>Tatiana</strong>, your talent assistant.</p><p>I can walk you through our <strong>4 departments and 19 executive profiles</strong>, check whether your background fits our open roles, or share details about <strong>Takyma</strong> and <strong>Porcada Sanctuary</strong>.</p>',
            placeholder: 'Type your question or profile here...',
            powered: 'Tatiana · Takyma Investment Pioneer',
            resetTitle: 'Reset conversation',
            closeTitle: 'Close chat',
            openAria: 'Open Tatiana virtual assistant',
            sendAria: 'Send message',
            quickTopics: [
                { id: 'about', label: 'About Takyma' },
                { id: 'porcada', label: 'Porcada Sanctuary' },
                { id: 'careers', label: 'Job Openings' },
                { id: 'candidate_screen', label: 'Check Profile Fit' },
                { id: 'structure', label: 'Legal Structure' },
                { id: 'contact', label: 'Contact' }
            ],
            portalQuickTopics: [
                { id: 'candidate_screen', label: 'Check Profile Fit' },
                { id: 'careers', label: 'Roles & Areas' },
                { id: 'career_departments', label: 'HR Requirements' },
                { id: 'about', label: 'About Takyma' },
                { id: 'porcada', label: 'Porcada Sanctuary' },
                { id: 'contact', label: 'HR Contact' }
            ],
            responses: {
                about: {
                    html: '<p><strong>Takyma Investment Pioneer</strong>, headquartered in <strong>Panama</strong>, is a real estate investment firm specializing in global luxury hospitality.</p><ul><li><strong>Active value creation:</strong> hotel asset revaluation (3★ to 4★ and 5★ upgrading) and landmark ecoresorts.</li><li><strong>Operational excellence:</strong> daily hotel management delegated to leading International Hotel Chains (CHI).</li><li><strong>Generational vision:</strong> private wealth protected under Panamanian corporate architecture.</li></ul>',
                    actions: [
                        { type: 'section', target: 'about', label: 'About Us' },
                        { type: 'intent', target: 'porcada', label: 'Explore Porcada Sanctuary' }
                    ]
                },
                structure: {
                    html: '<p>Our legal and operational architecture ensures solidity and asset protection:</p><ul><li><strong>Panama Jurisdiction (S.A.):</strong> corporate flexibility and wealth privacy.</li><li><strong>SPV Ring-Fencing:</strong> each asset is legally segregated to shield the central holding.</li><li><strong>Governance &amp; Oversight:</strong> strict KPI-driven Management Agreements and fiduciary control.</li></ul>',
                    actions: [
                        { type: 'section', target: 'legal-structure', label: 'Legal Structure' },
                        { type: 'section', target: 'operational-architecture', label: 'Operational Architecture' }
                    ]
                },
                porcada: {
                    html: '<p><strong>Porcada Sanctuary</strong> is our flagship development on <strong>Isla La Porcada, Panama Pacific</strong>:</p><ul><li><strong>347 hectares</strong> of protected mangroves and <strong>13 km of pristine beaches</strong>.</li><li><strong>100-Suite Boutique Hotel</strong> + <strong>50 Beach Villas</strong> + <strong>50 Overwater Villas</strong>.</li><li><strong>Private jet runway</strong> and <strong>luxury yacht marina</strong>.</li></ul>',
                    actions: [
                        { type: 'external', url: CONFIG.channels.porcadaUrl, label: 'Visit Porcada Sanctuary' },
                        { type: 'intent', target: 'careers', label: 'Project Career Openings' }
                    ]
                },
                careers: {
                    html: '<p>Thank you for your interest in joining <strong>Takyma Investment Pioneer</strong> and <strong>Porcada Sanctuary</strong>!</p><p>When our job openings go live, all positions are managed via our <strong>Recruitment Portal</strong> across <strong>4 specialized departments</strong> (19 executive &amp; corporate profiles):</p><ul><li><strong>Commercial &amp; Relations:</strong> Head of Sales, Relationship Directors (Europe, N. America, MENA &amp; Asia, LATAM), Concierge Member Experience, Regional IRO.</li><li><strong>Marketing &amp; Brand:</strong> CMO, Brand Strategist &amp; Art Director, Bilingual Content Creator, Event Manager · Private Salons.</li><li><strong>Compliance &amp; Risk:</strong> MLRO, KYC / AML Officer (FATCA/CRS), Due Diligence Analyst.</li><li><strong>Operations &amp; Support:</strong> Sales Ops Manager, CRM &amp; Pipeline Manager, BI Data Analyst, Bilingual Coordinator ES/EN, Executive Assistant.</li></ul>',
                    actions: [
                        { type: 'intent', target: 'candidate_screen', label: 'Check if my profile fits' },
                        { type: 'external', url: CONFIG.channels.recruitmentPortalUrl, label: 'Open Recruitment Portal' },
                        { type: 'intent', target: 'career_departments', label: 'HR Contact & Requirements' }
                    ]
                },
                career_departments: {
                    html: '<p>Our openings target specialists with proven backgrounds in private banking / UHNWI relations, luxury hospitality real estate, international financial compliance, or bilingual executive operations.</p><p>Official recruiting desk: <strong>' + CONFIG.channels.recruitingEmail + '</strong></p>',
                    actions: [
                        { type: 'intent', target: 'candidate_screen', label: 'Check Profile Fit' },
                        { type: 'external', url: CONFIG.channels.recruitmentPortalUrl, label: 'Go to Recruitment Portal' }
                    ]
                },
                career_match: {
                    html: '<p>Your background aligns with one of the core areas in the <strong>Takyma Recruitment Portal</strong>.</p><p>Please review the detailed role requirements on the portal or complete our quick screening below to direct your application to <strong>' + CONFIG.channels.recruitingEmail + '</strong>.</p>',
                    actions: [
                        { type: 'external', url: CONFIG.channels.recruitmentPortalUrl, label: 'View Roles on Portal' },
                        { type: 'intent', target: 'candidate_screen', label: 'Screen & Apply' }
                    ]
                },
                candidate_screen: {
                    html: '<p>I will gladly check whether your background matches the profiles requested by <strong>Takyma Investment Pioneer</strong>. Please fill in these brief details:</p>',
                    showCandidateForm: true
                },
                candidate_nomatch: {
                    html: '<p><strong>Thank you very much for your interest in Takyma Investment Pioneer</strong> and for taking the time to reach out to us.</p><p>At this stage, our published positions are strictly focused on specialized corporate and executive profiles in <strong>Commercial / UHNWI Relations, Luxury Marketing, Compliance (AML/KYC/Due Diligence), and Executive Operations</strong>. Accordingly, your current profile does not match the requirements of the roles we are hiring for.</p><p>We sincerely appreciate your application, wish you every success in your career search, and invite you to check our <strong>Recruitment Portal</strong> in the future for upcoming expansion phases.</p>',
                    actions: [
                        { type: 'external', url: CONFIG.channels.recruitmentPortalUrl, label: 'Visit Recruitment Portal' },
                        { type: 'intent', target: 'about', label: 'About Takyma' }
                    ]
                },
                contact: {
                    html: '<p>I would be delighted to connect you with the <strong>Takyma Investment Pioneer</strong> team:</p><ul><li>Corporate &amp; Investment inquiries: <strong>' + CONFIG.channels.email + '</strong></li><li>Careers &amp; Recruiting: <strong>' + CONFIG.channels.recruitingEmail + '</strong></li><li>Headquarters: Balboa Avenue, Panama City · +507 123-4567</li></ul><p>You may prepare your inquiry right below:</p>',
                    showContactForm: true
                },
                fallback: {
                    html: '<p>Thank you for your message. I am <strong>Tatiana</strong>, and I can assist you with <strong>Takyma Investment Pioneer</strong>, our <strong>legal &amp; patrimonial structure</strong>, <strong>Porcada Sanctuary</strong>, or our <strong>job openings &amp; applications</strong>.</p><p>You may also reach our team directly at <strong>' + CONFIG.channels.email + '</strong>.</p>',
                    actions: [
                        { type: 'intent', target: 'careers', label: 'Job Openings' },
                        { type: 'intent', target: 'candidate_screen', label: 'Check Profile Fit' },
                        { type: 'intent', target: 'contact', label: 'Direct Contact' }
                    ]
                }
            },
            form: {
                namePlaceholder: 'Your full name',
                interestOptions: [
                    { value: 'general', label: 'Corporate inquiry / Partnerships' },
                    { value: 'investment', label: 'Hotel Investment / Porcada Sanctuary' },
                    { value: 'careers', label: 'Job Openings & Recruiting inquiry' }
                ],
                messagePlaceholder: 'Briefly describe your inquiry...',
                submitLabel: 'Prepare email inquiry',
                sentConfirm: 'Your email client has been prepared for <strong>{email}</strong>. You may also write directly to <strong>{email}</strong>.',
                defaultMsg: 'I would like to receive institutional information from Takyma Investment Pioneer.'
            },
            candidateForm: {
                namePlaceholder: 'Your full name',
                areaLabel: 'Area of expertise',
                areaOptions: [
                    { value: 'comercial', label: 'Commercial / UHNWI Sales / Concierge' },
                    { value: 'marketing', label: 'Luxury Marketing / Branding / Events' },
                    { value: 'compliance', label: 'Compliance / AML / KYC / Due Diligence' },
                    { value: 'soporte', label: 'Operations / CRM / BI / Executive Assistant' },
                    { value: 'other', label: 'Other profile (hospitality ops, construction, tech, general...)' }
                ],
                levelOptions: [
                    { value: 'senior_bilingual', label: 'Solid experience (3+ years) & ES/EN fluency' },
                    { value: 'mid_single', label: 'Mid-level experience or single-language' },
                    { value: 'none', label: 'No prior experience in these areas' }
                ],
                notesPlaceholder: 'Briefly state your current role or specialty...',
                submitLabel: 'Check compatibility',
                matchHtml: '<p>Wonderful, <strong>{name}</strong>! Your background in <strong>{area}</strong> aligns with the active hiring tracks at <strong>Takyma Investment Pioneer</strong>.</p><p>Please review the role details on our <strong>Recruitment Portal</strong> and send your CV to <strong>{email}</strong>.</p>',
                noMatchHtml: '<p><strong>Thank you very much, {name}, for your interest in Takyma Investment Pioneer</strong> and for sharing your profile with us.</p><p>At this stage, our open positions require specialized experience within Commercial UHNWI, Luxury Marketing, Compliance (AML/KYC/Due Diligence), or Bilingual Executive Operations, so your profile does not match the requested roles at this time.</p><p>We truly appreciate your application, wish you every success ahead, and encourage you to revisit our Recruitment Portal for future openings.</p>',
                sendCvLabel: 'Prepare CV email',
                openPortalLabel: 'Open Recruitment Portal',
                cvSentConfirm: 'Your application email has been prepared for <strong>{email}</strong>. Please attach your CV before sending.'
            }
        },
        ru: {
            subtitle: 'Помощник · Takyma Investment Pioneer',
            portalSubtitle: 'Помощник · Портал рекрутинга Takyma',
            teaser: 'Здравствуйте, я <strong>Татьяна</strong>. Добро пожаловать в Takyma! Рассказать об инвестициях или о наших <strong>вакансиях</strong>?',
            portalTeaser: 'Здравствуйте, я <strong>Татьяна</strong>. Добро пожаловать на <strong>Портал рекрутинга</strong>! Проверить соответствие профиля или рассказать о вакансиях?',
            welcome: '<p>Добро пожаловать в <strong>Takyma Investment Pioneer</strong>! Я <strong>Татьяна</strong>, ваш цифровой ассистент.</p><p>Я расскажу о нашей инвестиционной компании в Панаме, проекте <strong>Porcada Sanctuary</strong>, контактах и актуальных <strong>вакансиях и отборе кандидатов</strong>.</p>',
            portalWelcome: '<p>Добро пожаловать на <strong>Портал рекрутинга Takyma Investment Pioneer</strong>! Я <strong>Татьяна</strong>, ваш ассистент по подбору персонала.</p><p>Помогу разобраться в <strong>4 направлениях и 19 профилях</strong>, оценить соответствие вашего опыта или рассказать о <strong>Takyma</strong> и <strong>Porcada Sanctuary</strong>.</p>',
            placeholder: 'Введите ваш вопрос или профиль...',
            powered: 'Татьяна · Takyma Investment Pioneer',
            resetTitle: 'Сбросить диалог',
            closeTitle: 'Закрыть чат',
            openAria: 'Открыть виртуального ассистента Татьяну',
            sendAria: 'Отправить сообщение',
            quickTopics: [
                { id: 'about', label: 'О Takyma' },
                { id: 'porcada', label: 'Porcada Sanctuary' },
                { id: 'careers', label: 'Вакансии' },
                { id: 'candidate_screen', label: 'Оценить профиль' },
                { id: 'structure', label: 'Структура' },
                { id: 'contact', label: 'Контакты' }
            ],
            portalQuickTopics: [
                { id: 'candidate_screen', label: 'Оценить профиль' },
                { id: 'careers', label: 'Направления' },
                { id: 'career_departments', label: 'Требования HR' },
                { id: 'about', label: 'О Takyma' },
                { id: 'porcada', label: 'Porcada Sanctuary' },
                { id: 'contact', label: 'Контакты HR' }
            ],
            responses: {
                about: {
                    html: '<p><strong>Takyma Investment Pioneer</strong> (штаб-квартира в <strong>Панаме</strong>) — инвестиционная компания в сфере элитной гостиничной недвижимости.</p><ul><li><strong>Рост стоимости активов:</strong> повышение категории отелей (3★ → 4★ → 5★) и создание уникальных эко-курортов.</li><li><strong>Операционное превосходство:</strong> управление делегируется ведущим международным гостиничным сетям (CHI).</li><li><strong>Защита капитала:</strong> долгосрочная стратегия поколений на базе панамской корпоративной структуры.</li></ul>',
                    actions: [
                        { type: 'section', target: 'about', label: 'О компании' },
                        { type: 'intent', target: 'porcada', label: 'О Porcada Sanctuary' }
                    ]
                },
                structure: {
                    html: '<p>Юридическая и операционная архитектура Takyma:</p><ul><li><strong>Юрисдикция Панамы (S.A.):</strong> гибкость и защита семейного капитала.</li><li><strong>Сегрегация через SPV:</strong> каждый актив изолирован от рисков материнского холдинга.</li><li><strong>Контроль и KPI:</strong> строгие контракты с гостиничными операторами и фидуциарный надзор.</li></ul>',
                    actions: [
                        { type: 'section', target: 'legal-structure', label: 'Юридическая структура' },
                        { type: 'section', target: 'operational-architecture', label: 'Операционная модель' }
                    ]
                },
                porcada: {
                    html: '<p><strong>Porcada Sanctuary</strong> — наш флагманский проект на <strong>острове Ла Поркада, Панама</strong>:</p><ul><li><strong>347 гектаров</strong> заповедной природы и <strong>13 км девственных пляжей</strong>.</li><li><strong>Бутик-отель на 100 номеров</strong> + <strong>50 вилл на пляже</strong> + <strong>50 вилл на воде</strong>.</li><li><strong>Частная взлетно-посадочная полоса</strong> и <strong>марина для яхт</strong>.</li></ul>',
                    actions: [
                        { type: 'external', url: CONFIG.channels.porcadaUrl, label: 'Перейти к Porcada Sanctuary' },
                        { type: 'intent', target: 'careers', label: 'Вакансии проекта' }
                    ]
                },
                careers: {
                    html: '<p>Благодарим за интерес к карьере в <strong>Takyma Investment Pioneer</strong> и <strong>Porcada Sanctuary</strong>!</p><p>После публикации вакансий отбор ведется через наш <strong>Портал рекрутинга</strong> по <strong>4 ключевым направлениям</strong> (19 специализированных ролей):</p><ul><li><strong>Коммерция и отношения с клиентами:</strong> Head of Sales, Relationship Directors, Concierge Member Experience, Regional IRO.</li><li><strong>Маркетинг и бренд:</strong> CMO, Brand Strategist, Content Creator, Event Manager.</li><li><strong>Комплаенс и риски:</strong> MLRO, KYC / AML Officer (FATCA/CRS), Due Diligence Analyst.</li><li><strong>Операции и поддержка:</strong> Sales Ops, CRM Manager, Data Analyst BI, двуязычный координатор, Executive Assistant.</li></ul>',
                    actions: [
                        { type: 'intent', target: 'candidate_screen', label: 'Проверить соответствие профиля' },
                        { type: 'external', url: CONFIG.channels.recruitmentPortalUrl, label: 'Открыть Портал рекрутинга' }
                    ]
                },
                career_departments: {
                    html: '<p>Мы ищем специалистов с опытом в private banking / UHNWI, люксовой недвижимости, международном комплаенсе или двуязычном операционном управлении. Контакт HR: <strong>' + CONFIG.channels.recruitingEmail + '</strong>.</p>',
                    actions: [
                        { type: 'intent', target: 'candidate_screen', label: 'Проверить профиль' },
                        { type: 'external', url: CONFIG.channels.recruitmentPortalUrl, label: 'Портал рекрутинга' }
                    ]
                },
                career_match: {
                    html: '<p>Ваш профиль соответствует одному из направлений <strong>Портала рекрутинга Takyma</strong>. Вы можете изучить требования на портале или пройти быструю проверку ниже для отправки резюме на <strong>' + CONFIG.channels.recruitingEmail + '</strong>.</p>',
                    actions: [
                        { type: 'external', url: CONFIG.channels.recruitmentPortalUrl, label: 'Открыть вакансии' },
                        { type: 'intent', target: 'candidate_screen', label: 'Отправить заявку' }
                    ]
                },
                candidate_screen: {
                    html: '<p>С удовольствием проверю, соответствует ли ваш опыт требованиям <strong>Takyma Investment Pioneer</strong>. Заполните краткую форму:</p>',
                    showCandidateForm: true
                },
                candidate_nomatch: {
                    html: '<p><strong>Большое спасибо за ваш интерес к Takyma Investment Pioneer</strong> и уделенное время.</p><p>На данном этапе наши открытые вакансии ориентированы исключительно на узкоспециализированные роли в сферах <strong>UHNWI-продаж, люксового маркетинга, комплаенса (AML/KYC/Due Diligence) и корпоративной операционной поддержки</strong>, поэтому сейчас ваш профиль не соответствует запрашиваемым позициям.</p><p>Мы искренне благодарим вас за обращение, желаем успехов в профессиональном развитии и приглашаем следить за будущими этапами набора на нашем <strong>Портале рекрутинга</strong>.</p>',
                    actions: [
                        { type: 'external', url: CONFIG.channels.recruitmentPortalUrl, label: 'Портал рекрутинга' },
                        { type: 'intent', target: 'about', label: 'О компании Takyma' }
                    ]
                },
                contact: {
                    html: '<p>Буду рада связать вас с командой <strong>Takyma Investment Pioneer</strong>:</p><ul><li>Общие и инвестиционные запросы: <strong>' + CONFIG.channels.email + '</strong></li><li>Подбор персонала: <strong>' + CONFIG.channels.recruitingEmail + '</strong></li><li>Офис: Проспект Балбоа, Панама · +507 123-4567</li></ul>',
                    showContactForm: true
                },
                fallback: {
                    html: '<p>Спасибо за ваш вопрос. Я <strong>Татьяна</strong> и могу рассказать о <strong>Takyma Investment Pioneer</strong>, нашей <strong>юридической структуре</strong>, проекте <strong>Porcada Sanctuary</strong> и <strong>вакансиях</strong>.</p>',
                    actions: [
                        { type: 'intent', target: 'careers', label: 'Вакансии' },
                        { type: 'intent', target: 'candidate_screen', label: 'Оценить профиль' },
                        { type: 'intent', target: 'contact', label: 'Контакты' }
                    ]
                }
            },
            form: {
                namePlaceholder: 'Ваше полное имя',
                interestOptions: [
                    { value: 'general', label: 'Корпоративный запрос / Партнерство' },
                    { value: 'investment', label: 'Инвестиции / Porcada Sanctuary' },
                    { value: 'careers', label: 'Вопрос по вакансиям' }
                ],
                messagePlaceholder: 'Кратко опишите ваш запрос...',
                submitLabel: 'Подготовить письмо',
                sentConfirm: 'Открыт почтовый клиент для отправки на <strong>{email}</strong>.',
                defaultMsg: 'Прошу направить информацию о Takyma Investment Pioneer.'
            },
            candidateForm: {
                namePlaceholder: 'Ваше имя и фамилия',
                areaLabel: 'Направление',
                areaOptions: [
                    { value: 'comercial', label: 'Коммерция / Продажи UHNWI / Консьерж' },
                    { value: 'marketing', label: 'Люксовый маркетинг / Брендинг / События' },
                    { value: 'compliance', label: 'Комплаенс / AML / KYC / Due Diligence' },
                    { value: 'soporte', label: 'Операции / CRM / BI / Исполнительный ассистент' },
                    { value: 'other', label: 'Другой профиль (персонал отеля, стройка, техника и т.д.)' }
                ],
                levelOptions: [
                    { value: 'senior_bilingual', label: 'Опыт 3+ года и свободный ES/EN' },
                    { value: 'mid_single', label: 'Средний опыт или без владения ES/EN' },
                    { value: 'none', label: 'Нет опыта в указанных сферах' }
                ],
                notesPlaceholder: 'Кратко укажите вашу специализацию...',
                submitLabel: 'Проверить соответствие',
                matchHtml: '<p>Отлично, <strong>{name}</strong>! Ваш опыт в сфере <strong>{area}</strong> соответствует ключевым направлениям отбора в <strong>Takyma Investment Pioneer</strong>.</p><p>Ознакомьтесь с вакансиями на <strong>Портале рекрутинга</strong> и направьте резюме на <strong>{email}</strong>.</p>',
                noMatchHtml: '<p><strong>Большое спасибо, {name}, за интерес к Takyma Investment Pioneer</strong> и предоставленную информацию.</p><p>На текущем этапе открытые вакансии требуют узкопрофильного опыта в сферах коммерции UHNWI, люксового маркетинга, комплаенса (AML/KYC/Due Diligence) или корпоративных операций, поэтому сейчас ваша кандидатура не подходит под запрашиваемые профили.</p><p>Искренне благодарим за отклик, желаем профессиональных успехов и приглашаем отслеживать новые вакансии на нашем Портале рекрутинга.</p>',
                sendCvLabel: 'Подготовить письмо с резюме',
                openPortalLabel: 'Открыть Портал рекрутинга',
                cvSentConfirm: 'Подготовлено письмо для <strong>{email}</strong>. Прикрепите ваше резюме перед отправкой.'
            }
        },
        zh: {
            subtitle: '智能助手 · Takyma Investment Pioneer',
            portalSubtitle: '人才助手 · Takyma 招聘门户',
            teaser: '您好，我是 <strong>Tatiana</strong>。欢迎来到 Takyma！想了解投资项目还是我们的<strong>招聘职位</strong>？',
            portalTeaser: '您好，我是 <strong>Tatiana</strong>。欢迎来到 <strong>Takyma 招聘门户</strong>！需要了解职位详情或评估您的简历匹配度吗？',
            welcome: '<p>欢迎来到 <strong>Takyma Investment Pioneer</strong>！我是您的数字助手 <strong>Tatiana</strong>。</p><p>我可以为您介绍我们在巴拿马的酒店房地产投资平台、<strong>Porcada Sanctuary</strong> 项目、商务联系以及<strong>招聘职位与候选人评估</strong>。</p>',
            portalWelcome: '<p>欢迎来到 <strong>Takyma Investment Pioneer 招聘门户</strong>！我是您的人才助手 <strong>Tatiana</strong>。</p><p>我可以为您介绍<strong>4 大部门与 19 个核心职位</strong>、快速评估您的背景是否匹配招聘要求，或介绍 <strong>Takyma</strong> 与 <strong>Porcada Sanctuary</strong>。</p>',
            placeholder: '请输入您的问题或职业背景...',
            powered: 'Tatiana · Takyma Investment Pioneer',
            resetTitle: '重置对话',
            closeTitle: '关闭聊天',
            openAria: '打开 Tatiana 虚拟助手',
            sendAria: '发送消息',
            quickTopics: [
                { id: 'about', label: '关于 Takyma' },
                { id: 'porcada', label: 'Porcada Sanctuary' },
                { id: 'careers', label: '招聘职位' },
                { id: 'candidate_screen', label: '简历初筛' },
                { id: 'structure', label: '法律架构' },
                { id: 'contact', label: '联系我们' }
            ],
            portalQuickTopics: [
                { id: 'candidate_screen', label: '简历初筛' },
                { id: 'careers', label: '招聘部门与职位' },
                { id: 'career_departments', label: '招聘要求' },
                { id: 'about', label: '关于 Takyma' },
                { id: 'porcada', label: 'Porcada Sanctuary' },
                { id: 'contact', label: '联系招聘团队' }
            ],
            responses: {
                about: {
                    html: '<p><strong>Takyma Investment Pioneer</strong> 总部位于<strong>巴拿马</strong>，专注于全球奢华酒店房地产投资与资产重估。</p><ul><li><strong>主动资产增值：</strong>酒店星级升级（3★ → 4★ → 5★）及高端生态度假村开发。</li><li><strong>卓越运营：</strong>日常运营委托国际领先酒店集团（CHI）管理。</li><li><strong>世代传承：</strong>在巴拿马稳健公司架构下实现私人财富长期保值。</li></ul>',
                    actions: [
                        { type: 'section', target: 'about', label: '关于我们' },
                        { type: 'intent', target: 'porcada', label: '查看 Porcada Sanctuary' }
                    ]
                },
                structure: {
                    html: '<p>Takyma 的法律与运营支柱：</p><ul><li><strong>巴拿马司法管辖区 (S.A.)：</strong>兼具灵活性与财富隐私保护。</li><li><strong>SPV 风险隔离：</strong>每个大型项目通过独立 SPV 隔离运营风险。</li><li><strong>受托治理：</strong>以严格财务 KPI 为核心的酒店管理协议与监督委员会。</li></ul>',
                    actions: [
                        { type: 'section', target: 'legal-structure', label: '法律架构' },
                        { type: 'section', target: 'operational-architecture', label: '运营架构' }
                    ]
                },
                porcada: {
                    html: '<p><strong>Porcada Sanctuary</strong> 是我们位于<strong>巴拿马太平洋 Porcada 岛</strong>的旗舰项目：</p><ul><li><strong>347 公顷</strong>受保护红树林与 <strong>13 公里原始海滩</strong>。</li><li><strong>100 间套房精品酒店</strong> + <strong>50 栋海滩别墅</strong> + <strong>50 栋水上别墅</strong>。</li><li>配备<strong>私人飞机跑道</strong>与<strong>豪华游艇码头</strong>。</li></ul>',
                    actions: [
                        { type: 'external', url: CONFIG.channels.porcadaUrl, label: '访问 Porcada Sanctuary' },
                        { type: 'intent', target: 'careers', label: '项目招聘职位' }
                    ]
                },
                careers: {
                    html: '<p>感谢您关注 <strong>Takyma Investment Pioneer</strong> 及 <strong>Porcada Sanctuary</strong> 的职业机会！</p><p>职位发布后，我们将通过<strong>招聘门户</strong>统一受理 <strong>4 大核心部门</strong>（19 个专业岗位）的申请：</p><ul><li><strong>商业与客户关系：</strong>Head of Sales、区域 Relationship Directors、Concierge 会员体验、区域 IRO。</li><li><strong>品牌与市场营销：</strong>CMO、品牌策略与艺术总监、双语内容创作者、私人沙龙活动经理。</li><li><strong>合规与风控：</strong>MLRO、KYC / AML 合规官 (FATCA/CRS)、尽职调查分析师。</li><li><strong>运营与支持：</strong>Sales Ops、CRM 经理、BI 数据分析师、西/英双语协调员、高管助理。</li></ul>',
                    actions: [
                        { type: 'intent', target: 'candidate_screen', label: '评估我的匹配度' },
                        { type: 'external', url: CONFIG.channels.recruitmentPortalUrl, label: '打开招聘门户' }
                    ]
                },
                career_departments: {
                    html: '<p>我们主要招募具有超高净值客户服务、奢华酒店地产、国际金融合规或双语运营管理背景的专业人才。招聘邮箱：<strong>' + CONFIG.channels.recruitingEmail + '</strong>。</p>',
                    actions: [
                        { type: 'intent', target: 'candidate_screen', label: '评估匹配度' },
                        { type: 'external', url: CONFIG.channels.recruitmentPortalUrl, label: '前往招聘门户' }
                    ]
                },
                career_match: {
                    html: '<p>您的背景与 <strong>Takyma 招聘门户</strong>中的重点岗位方向相符。请查看门户职位详情，或完成下方快速评估并将简历发送至 <strong>' + CONFIG.channels.recruitingEmail + '</strong>。</p>',
                    actions: [
                        { type: 'external', url: CONFIG.channels.recruitmentPortalUrl, label: '查看职位' },
                        { type: 'intent', target: 'candidate_screen', label: '完成评估并投递' }
                    ]
                },
                candidate_screen: {
                    html: '<p>我很乐意为您初步评估背景是否符合 <strong>Takyma Investment Pioneer</strong> 的招聘需求，请填写以下简要信息：</p>',
                    showCandidateForm: true
                },
                candidate_nomatch: {
                    html: '<p><strong>非常感谢您对 Takyma Investment Pioneer 的关注</strong>以及您宝贵的时间。</p><p>现阶段我们开放的职位主要集中于<strong>超高净值商业拓展、奢华品牌营销、金融合规 (AML/KYC/尽职调查) 及双语运营支持</strong>等专业管理岗位，因此您当前的职业背景暂不符合本阶段所招募的岗位要求。</p><p>衷心感谢您的投递与热情，祝您未来职业发展顺利，并欢迎随时关注我们<strong>招聘门户</strong>后续阶段发布的新岗位。</p>',
                    actions: [
                        { type: 'external', url: CONFIG.channels.recruitmentPortalUrl, label: '查看招聘门户' },
                        { type: 'intent', target: 'about', label: '了解 Takyma' }
                    ]
                },
                contact: {
                    html: '<p>很高兴为您联系 <strong>Takyma Investment Pioneer</strong> 团队：</p><ul><li>商务与投资咨询：<strong>' + CONFIG.channels.email + '</strong></li><li>人才招聘：<strong>' + CONFIG.channels.recruitingEmail + '</strong></li><li>总部：巴拿马城巴尔博亚大道 · +507 123-4567</li></ul>',
                    showContactForm: true
                },
                fallback: {
                    html: '<p>感谢您的留言！我是 <strong>Tatiana</strong>，可以为您解答关于 <strong>Takyma Investment Pioneer</strong>、<strong>法律与财富架构</strong>、<strong>Porcada Sanctuary</strong> 以及<strong>招聘职位</strong>的任何问题。</p>',
                    actions: [
                        { type: 'intent', target: 'careers', label: '招聘职位' },
                        { type: 'intent', target: 'candidate_screen', label: '简历初筛' },
                        { type: 'intent', target: 'contact', label: '联系我们' }
                    ]
                }
            },
            form: {
                namePlaceholder: '您的姓名',
                interestOptions: [
                    { value: 'general', label: '企业咨询 / 商务合作' },
                    { value: 'investment', label: '酒店投资 / Porcada Sanctuary' },
                    { value: 'careers', label: '招聘与职位咨询' }
                ],
                messagePlaceholder: '请简要描述您的咨询内容...',
                submitLabel: '生成邮件咨询',
                sentConfirm: '已为您打开邮件客户端，收件人：<strong>{email}</strong>。',
                defaultMsg: '我希望获取 Takyma Investment Pioneer 的机构介绍资料。'
            },
            candidateForm: {
                namePlaceholder: '您的姓名',
                areaLabel: '专业领域',
                areaOptions: [
                    { value: 'comercial', label: '商业拓展 / UHNWI 销售 / 礼宾服务' },
                    { value: 'marketing', label: '奢华营销 / 品牌策划 / 私人活动' },
                    { value: 'compliance', label: '合规风控 / AML / KYC / 尽职调查' },
                    { value: 'soporte', label: '运营管理 / CRM / BI / 高管助理' },
                    { value: 'other', label: '其他岗位（基层酒店服务、工程施工、通用技术等）' }
                ],
                levelOptions: [
                    { value: 'senior_bilingual', label: '3年以上相关经验且精通西语/英语' },
                    { value: 'mid_single', label: '经验较少或仅掌握单一语言' },
                    { value: 'none', label: '暂无上述领域相关经验' }
                ],
                notesPlaceholder: '请简要填写您目前的职位或专长...',
                submitLabel: '检查岗位匹配度',
                matchHtml: '<p>太好了，<strong>{name}</strong>！您在 <strong>{area}</strong> 的背景非常契合 <strong>Takyma Investment Pioneer</strong> 的重点招聘方向。</p><p>欢迎前往<strong>招聘门户</strong>查看职位详情，并将简历发送至 <strong>{email}</strong>。</p>',
                noMatchHtml: '<p><strong>非常感谢您，{name}，关注 Takyma Investment Pioneer</strong>并与我们分享您的简历意向。</p><p>目前我们开放的职位专注招聘具备商业拓展、奢华品牌营销、金融合规或双语运营经验的专业人才，因此您的背景暂未匹配本阶段岗位要求。</p><p>感谢您的申请，祝您前程似锦，欢迎日后继续关注我们的招聘门户。</p>',
                sendCvLabel: '准备发送简历邮件',
                openPortalLabel: '打开招聘门户',
                cvSentConfirm: '已为您准备好发往 <strong>{email}</strong> 的应聘邮件，发送前请附上您的简历。'
            }
        }
    };

    // Palabras clave para perfiles fuera del alcance actual -> agradecimiento cortés
    var NON_MATCHING_ROLE_KEYWORDS = [
        'albanil', 'construccion', 'obrero', 'carpintero', 'fontanero', 'plomero', 'electricista',
        'mecanico', 'soldador', 'camarero', 'mesero', 'cocinero', 'chef', 'lavaplatos', 'limpieza',
        'mucama', 'camarista', 'housekeeping', 'jardinero', 'chofer', 'conductor', 'repartidor',
        'vigilante', 'guardia', 'seguridad fisica', 'portero', 'recepcionista', 'botones',
        'enfermero', 'medico', 'doctor', 'profesor', 'maestro', 'programador', 'desarrollador',
        'practicante', 'becario', 'pasante', 'sin experiencia', 'no encajo', 'no coincido',
        'carpenter', 'plumber', 'electrician', 'waiter', 'cook', 'cleaner', 'driver', 'guard',
        'internship', 'intern', 'no experience', 'not a fit',
        'строител', 'повар', 'официант', 'уборщ', 'водител', 'охранник', 'без опыта',
        '建筑', '厨师', '服务员', '保洁', '司机', '保安', '实习', '无经验'
    ];

    // Palabras clave de roles que SÍ encajan en las 4 áreas de Takyma
    var MATCHING_ROLE_KEYWORDS = [
        'head of sales', 'relationship director', 'iro', 'concierge', 'uhnwi', 'family office',
        'capital introduction', 'cmo', 'brand strategist', 'art director', 'content creator',
        'event manager', 'mlro', 'kyc', 'aml', 'fatca', 'crs', 'due diligence', 'compliance',
        'sales operations', 'crm', 'data analyst', 'bi ', 'executive assistant', 'asistente ejecutivo',
        'coordinador bilingue', 'bilingual coordinator'
    ];

    var INTENT_KEYWORDS = [
        {
            intent: 'candidate_nomatch',
            words: NON_MATCHING_ROLE_KEYWORDS
        },
        {
            intent: 'career_match',
            words: MATCHING_ROLE_KEYWORDS
        },
        {
            intent: 'careers',
            words: [
                'empleo', 'trabajo', 'vacante', 'vacantes', 'oferta', 'ofertas', 'postular',
                'postulacion', 'candidato', 'candidata', 'candidatura', 'curriculum', 'cv',
                'reclutamiento', 'seleccion', 'rrhh', 'recursos humanos', 'trabajar', 'puesto',
                'career', 'careers', 'job', 'jobs', 'hiring', 'recruit', 'recruitment', 'apply',
                'applicant', 'candidate', 'resume', 'position', 'role', 'opening',
                'ваканс', 'работ', 'резюме', 'карьер', 'рекрутинг', 'соискат', 'должност',
                '招聘', '工作', '职位', '简历', '求职', '应聘', '候选人'
            ]
        },
        {
            intent: 'porcada',
            words: [
                'porcada', 'sanctuary', 'isla', 'ecoresort', 'resort', 'villa', 'villas', 'hotel',
                'boutique', 'marina', 'jet', 'fundadores', 'founders', 'остров', 'вилла', 'отель',
                '度假村', '别墅', '酒店'
            ]
        },
        {
            intent: 'structure',
            words: [
                'legal', 'estructura', 'spv', 'holding', 'gobernanza', 'patrimonial', 'fiduciario',
                'pilar', 'pilares', 'operativa', 'delegacion', 'chi', 'upgrading', 'structure',
                'governance', 'юридическ', 'структур', 'управлен', '法律', '架构', '治理'
            ]
        },
        {
            intent: 'contact',
            words: [
                'contacto', 'contactar', 'email', 'correo', 'telefono', 'direccion', 'panama',
                'ubicacion', 'hablar', 'reunion', 'contact', 'phone', 'address', 'office',
                'контакт', 'почт', 'телефон', 'связат', '联系', '邮箱', '电话'
            ]
        },
        {
            intent: 'about',
            words: [
                'takyma', 'quienes', 'sobre', 'empresa', 'firma', 'vision', 'mision', 'hola',
                'buenos', 'buenas', 'bienvenida', 'about', 'company', 'firm', 'hello', 'hi',
                'привет', 'здравств', 'о компан', '你好', '关于'
            ]
        }
    ];

    function normalizeLang(lang) {
        var short = (lang || '').toLowerCase().slice(0, 2);
        return SUPPORTED_LANGS.indexOf(short) !== -1 ? short : 'es';
    }

    function detectPageLanguage() {
        try {
            var urlLang = new URLSearchParams(window.location.search).get('lang');
            if (urlLang && SUPPORTED_LANGS.indexOf(urlLang) !== -1) return urlLang;
        } catch (e) {}
        try {
            var stored = localStorage.getItem('selectedLanguage');
            if (stored && SUPPORTED_LANGS.indexOf(stored) !== -1) return stored;
        } catch (e) {}
        return normalizeLang(document.documentElement.getAttribute('lang'));
    }

    function normalizeText(text) {
        return (text || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }

    function matchIntent(input) {
        var norm = normalizeText(input);
        for (var i = 0; i < INTENT_KEYWORDS.length; i++) {
            var group = INTENT_KEYWORDS[i];
            for (var j = 0; j < group.words.length; j++) {
                if (norm.indexOf(normalizeText(group.words[j])) !== -1) {
                    return group.intent;
                }
            }
        }
        return 'fallback';
    }

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    // Hook preparado para conectar una IA externa en el futuro (modo 'api')
    async function fetchExternalReply(message, history, lang) {
        if (!CONFIG.apiEndpoint) {
            return null;
        }
        var res = await fetch(CONFIG.apiEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: message, history: history, lang: lang })
        });
        if (!res.ok) {
            throw new Error('API response error');
        }
        return res.json();
    }

    function initTatianaBot() {
        if (document.getElementById('tatiana-bot-root')) return;

        var state = {
            lang: detectPageLanguage(),
            isOpen: false,
            teaserDismissed: false,
            history: []
        };

        var root = document.createElement('div');
        root.id = 'tatiana-bot-root';
        root.className = 'tatiana-bot-root' + (CONFIG.context === 'portal' ? ' is-portal' : '');

        root.innerHTML = [
            '<div class="tatiana-bot-teaser" id="tb-teaser" role="button" tabindex="0">',
            '  <button type="button" class="tatiana-bot-teaser-close" id="tb-teaser-close" aria-label="Cerrar">&times;</button>',
            '  <div id="tb-teaser-text"></div>',
            '</div>',
            '<div class="tatiana-bot-window" id="tb-window" role="dialog" aria-labelledby="tb-title">',
            '  <div class="tatiana-bot-header">',
            '    <div class="tatiana-bot-identity">',
            '      <div class="tatiana-bot-avatar-wrap">',
            '        <img src="' + CONFIG.avatarPath + '" alt="' + escapeHtml(CONFIG.assistantName) + '">',
            '      </div>',
            '      <div>',
            '        <h3 class="tatiana-bot-name" id="tb-title">' + escapeHtml(CONFIG.assistantName) + '</h3>',
            '        <p class="tatiana-bot-subtitle" id="tb-subtitle"></p>',
            '      </div>',
            '    </div>',
            '    <div class="tatiana-bot-controls">',
            '      <div class="tatiana-bot-lang-switch" aria-label="Idioma del asistente">',
            '        <button type="button" class="tatiana-bot-lang-btn" data-tb-lang="es">ES</button>',
            '        <button type="button" class="tatiana-bot-lang-btn" data-tb-lang="en">EN</button>',
            '        <button type="button" class="tatiana-bot-lang-btn" data-tb-lang="ru">RU</button>',
            '        <button type="button" class="tatiana-bot-lang-btn" data-tb-lang="zh">ZH</button>',
            '      </div>',
            '      <button type="button" class="tatiana-bot-icon-btn" id="tb-reset" title="">&#8635;</button>',
            '      <button type="button" class="tatiana-bot-icon-btn" id="tb-close" title="">&times;</button>',
            '    </div>',
            '  </div>',
            '  <div class="tatiana-bot-messages" id="tb-messages"></div>',
            '  <div class="tatiana-bot-quickbar" id="tb-quickbar"></div>',
            '  <div class="tatiana-bot-input-wrap">',
            '    <form class="tatiana-bot-form-row" id="tb-form">',
            '      <input type="text" class="tatiana-bot-input" id="tb-input" autocomplete="off">',
            '      <button type="submit" class="tatiana-bot-send" id="tb-send"><i class="fas fa-paper-plane"></i></button>',
            '    </form>',
            '    <div class="tatiana-bot-powered" id="tb-powered"></div>',
            '  </div>',
            '</div>',
            '<button type="button" class="tatiana-bot-launcher" id="tb-launcher">',
            '  <img src="' + CONFIG.avatarPath + '" alt="' + escapeHtml(CONFIG.assistantName) + '">',
            '  <span class="tatiana-bot-launcher-status" aria-hidden="true"></span>',
            '</button>'
        ].join('');

        document.body.appendChild(root);

        var el = {
            teaser: document.getElementById('tb-teaser'),
            teaserClose: document.getElementById('tb-teaser-close'),
            teaserText: document.getElementById('tb-teaser-text'),
            win: document.getElementById('tb-window'),
            launcher: document.getElementById('tb-launcher'),
            subtitle: document.getElementById('tb-subtitle'),
            messages: document.getElementById('tb-messages'),
            quickbar: document.getElementById('tb-quickbar'),
            form: document.getElementById('tb-form'),
            input: document.getElementById('tb-input'),
            send: document.getElementById('tb-send'),
            powered: document.getElementById('tb-powered'),
            reset: document.getElementById('tb-reset'),
            close: document.getElementById('tb-close'),
            langBtns: root.querySelectorAll('[data-tb-lang]')
        };

        function t() {
            return I18N[state.lang] || I18N.es;
        }

        function scrollToBottom() {
            el.messages.scrollTop = el.messages.scrollHeight;
        }

        function updateUiStrings() {
            var copy = t();
            var isPortal = CONFIG.context === 'portal';
            el.subtitle.textContent = (isPortal && copy.portalSubtitle) ? copy.portalSubtitle : copy.subtitle;
            el.teaserText.innerHTML = (isPortal && copy.portalTeaser) ? copy.portalTeaser : copy.teaser;
            el.input.placeholder = copy.placeholder;
            el.powered.textContent = copy.powered;
            el.reset.title = copy.resetTitle;
            el.close.title = copy.closeTitle;
            el.launcher.setAttribute('aria-label', copy.openAria);
            el.send.setAttribute('aria-label', copy.sendAria);

            el.langBtns.forEach(function (btn) {
                btn.classList.toggle('is-active', btn.getAttribute('data-tb-lang') === state.lang);
            });

            renderQuickTopics();
        }

        function renderQuickTopics() {
            var copy = t();
            var topics = (CONFIG.context === 'portal' && copy.portalQuickTopics)
                ? copy.portalQuickTopics
                : copy.quickTopics;
            el.quickbar.innerHTML = '';
            topics.forEach(function (topic) {
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'tatiana-bot-chip';
                btn.textContent = topic.label;
                btn.addEventListener('click', function () {
                    handleUserTopic(topic.id, topic.label);
                });
                el.quickbar.appendChild(btn);
            });
        }

        function appendMessage(role, htmlContent, options) {
            var opts = options || {};
            var row = document.createElement('div');
            row.className = 'tatiana-bot-msg-row ' + (role === 'user' ? 'is-user' : 'is-bot');

            if (role === 'bot') {
                var avatar = document.createElement('img');
                avatar.src = CONFIG.avatarPath;
                avatar.alt = CONFIG.assistantName;
                avatar.className = 'tatiana-bot-msg-mini-avatar';
                row.appendChild(avatar);
            }

            var bubble = document.createElement('div');
            bubble.className = 'tatiana-bot-bubble';
            bubble.innerHTML = htmlContent;

            if (role === 'bot' && opts.actions && opts.actions.length) {
                var actionsDiv = document.createElement('div');
                actionsDiv.className = 'tatiana-bot-actions';

                opts.actions.forEach(function (act) {
                    var actionBtn = document.createElement('button');
                    actionBtn.type = 'button';
                    actionBtn.className = 'tatiana-bot-action-link';
                    actionBtn.textContent = act.label;
                    actionBtn.addEventListener('click', function () {
                        if (act.type === 'section') {
                            var targetEl = document.getElementById(act.target);
                            if (targetEl) {
                                targetEl.scrollIntoView({ behavior: 'smooth' });
                            } else if (CONFIG.channels.siteUrl) {
                                window.open(CONFIG.channels.siteUrl + '#' + act.target, '_blank', 'noopener,noreferrer');
                            }
                        } else if (act.type === 'external' && act.url) {
                            window.open(act.url, '_blank', 'noopener,noreferrer');
                        } else if (act.type === 'intent') {
                            handleUserTopic(act.target, act.label);
                        } else if (typeof act.onClick === 'function') {
                            act.onClick();
                        }
                    });
                    actionsDiv.appendChild(actionBtn);
                });
                bubble.appendChild(actionsDiv);
            }

            if (role === 'bot' && opts.showContactForm) {
                bubble.appendChild(buildContactForm());
            }

            if (role === 'bot' && opts.showCandidateForm) {
                bubble.appendChild(buildCandidateForm());
            }

            row.appendChild(bubble);
            el.messages.appendChild(row);
            scrollToBottom();
            return row;
        }

        function buildContactForm() {
            var copy = t().form;
            var form = document.createElement('form');
            form.className = 'tatiana-bot-form';

            var nameInput = document.createElement('input');
            nameInput.type = 'text';
            nameInput.required = true;
            nameInput.placeholder = copy.namePlaceholder;

            var select = document.createElement('select');
            copy.interestOptions.forEach(function (opt) {
                var option = document.createElement('option');
                option.value = opt.value;
                option.textContent = opt.label;
                select.appendChild(option);
            });

            var msgInput = document.createElement('textarea');
            msgInput.rows = 2;
            msgInput.placeholder = copy.messagePlaceholder;

            var submitBtn = document.createElement('button');
            submitBtn.type = 'submit';
            submitBtn.className = 'tatiana-bot-form-submit';
            submitBtn.textContent = copy.submitLabel;

            form.appendChild(nameInput);
            form.appendChild(select);
            form.appendChild(msgInput);
            form.appendChild(submitBtn);

            form.addEventListener('submit', function (evt) {
                evt.preventDefault();
                var nameVal = nameInput.value.trim();
                var selectedOpt = select.options[select.selectedIndex];
                var interestLabel = selectedOpt ? selectedOpt.textContent : '';
                var targetEmail = select.value === 'careers'
                    ? CONFIG.channels.recruitingEmail
                    : CONFIG.channels.email;
                var bodyText = msgInput.value.trim() || copy.defaultMsg;

                var subject = encodeURIComponent('Takyma Investment Pioneer - ' + interestLabel + (nameVal ? ' (' + nameVal + ')' : ''));
                var body = encodeURIComponent(
                    'Nombre / Name: ' + nameVal + '\n' +
                    'Área / Topic: ' + interestLabel + '\n\n' +
                    bodyText
                );

                window.location.href = 'mailto:' + targetEmail + '?subject=' + subject + '&body=' + body;

                appendMessage(
                    'bot',
                    '<p>' + copy.sentConfirm.replace(/\{email\}/g, escapeHtml(targetEmail)) + '</p>'
                );
            });

            return form;
        }

        function buildCandidateForm() {
            var copy = t().candidateForm;
            var form = document.createElement('form');
            form.className = 'tatiana-bot-form';

            var nameInput = document.createElement('input');
            nameInput.type = 'text';
            nameInput.required = true;
            nameInput.placeholder = copy.namePlaceholder;

            var areaSelect = document.createElement('select');
            areaSelect.setAttribute('aria-label', copy.areaLabel);
            copy.areaOptions.forEach(function (opt) {
                var option = document.createElement('option');
                option.value = opt.value;
                option.textContent = opt.label;
                areaSelect.appendChild(option);
            });

            var levelSelect = document.createElement('select');
            copy.levelOptions.forEach(function (opt) {
                var option = document.createElement('option');
                option.value = opt.value;
                option.textContent = opt.label;
                levelSelect.appendChild(option);
            });

            var notesInput = document.createElement('textarea');
            notesInput.rows = 2;
            notesInput.placeholder = copy.notesPlaceholder;

            var submitBtn = document.createElement('button');
            submitBtn.type = 'submit';
            submitBtn.className = 'tatiana-bot-form-submit';
            submitBtn.textContent = copy.submitLabel;

            form.appendChild(nameInput);
            form.appendChild(areaSelect);
            form.appendChild(levelSelect);
            form.appendChild(notesInput);
            form.appendChild(submitBtn);

            form.addEventListener('submit', function (evt) {
                evt.preventDefault();
                var nameVal = nameInput.value.trim();
                var areaVal = areaSelect.value;
                var areaLabel = areaSelect.options[areaSelect.selectedIndex].textContent;
                var levelVal = levelSelect.value;
                var notesVal = notesInput.value.trim();

                var notesTriggerNoMatch = notesVal && NON_MATCHING_ROLE_KEYWORDS.some(function (kw) {
                    return normalizeText(notesVal).indexOf(normalizeText(kw)) !== -1;
                });

                var isMatch = areaVal !== 'other' && levelVal !== 'none' && !notesTriggerNoMatch;

                if (!isMatch) {
                    var noMatchMsg = copy.noMatchHtml.replace(/\{name\}/g, escapeHtml(nameVal));
                    appendMessage('bot', noMatchMsg, {
                        actions: [
                            { type: 'external', url: CONFIG.channels.recruitmentPortalUrl, label: copy.openPortalLabel }
                        ]
                    });
                    return;
                }

                var matchMsg = copy.matchHtml
                    .replace(/\{name\}/g, escapeHtml(nameVal))
                    .replace(/\{area\}/g, escapeHtml(areaLabel))
                    .replace(/\{email\}/g, escapeHtml(CONFIG.channels.recruitingEmail));

                appendMessage('bot', matchMsg, {
                    actions: [
                        { type: 'external', url: CONFIG.channels.recruitmentPortalUrl, label: copy.openPortalLabel },
                        {
                            type: 'custom',
                            label: copy.sendCvLabel,
                            onClick: function () {
                                var subject = encodeURIComponent('Candidatura Takyma - ' + areaLabel + ' (' + nameVal + ')');
                                var body = encodeURIComponent(
                                    'Nombre / Name: ' + nameVal + '\n' +
                                    'Área / Area: ' + areaLabel + '\n' +
                                    'Experiencia / Level: ' + levelSelect.options[levelSelect.selectedIndex].textContent + '\n\n' +
                                    (notesVal || '')
                                );
                                window.location.href = 'mailto:' + CONFIG.channels.recruitingEmail + '?subject=' + subject + '&body=' + body;
                                appendMessage(
                                    'bot',
                                    '<p>' + copy.cvSentConfirm.replace(/\{email\}/g, escapeHtml(CONFIG.channels.recruitingEmail)) + '</p>'
                                );
                            }
                        }
                    ]
                });
            });

            return form;
        }

        function showTyping() {
            return appendMessage(
                'bot',
                '<div class="tatiana-bot-typing"><span></span><span></span><span></span></div>'
            );
        }

        function deliverLocalResponse(intentId) {
            var responses = t().responses;
            var payload = responses[intentId] || responses.fallback;
            appendMessage('bot', payload.html, {
                actions: payload.actions,
                showContactForm: Boolean(payload.showContactForm),
                showCandidateForm: Boolean(payload.showCandidateForm)
            });
            state.history.push({ role: 'assistant', intent: intentId });
        }

        function respondToText(userText) {
            state.history.push({ role: 'user', content: userText });
            var typingRow = showTyping();

            if (CONFIG.mode === 'api' && CONFIG.apiEndpoint) {
                fetchExternalReply(userText, state.history, state.lang)
                    .then(function (data) {
                        typingRow.remove();
                        if (data && data.replyHtml) {
                            appendMessage('bot', data.replyHtml);
                        } else {
                            deliverLocalResponse(matchIntent(userText));
                        }
                    })
                    .catch(function () {
                        typingRow.remove();
                        deliverLocalResponse(matchIntent(userText));
                    });
                return;
            }

            setTimeout(function () {
                typingRow.remove();
                deliverLocalResponse(matchIntent(userText));
            }, 420);
        }

        function handleUserTopic(intentId, labelText) {
            appendMessage('user', '<p>' + escapeHtml(labelText) + '</p>');
            var typingRow = showTyping();
            setTimeout(function () {
                typingRow.remove();
                deliverLocalResponse(intentId);
            }, 340);
        }

        function resetConversation() {
            var copy = t();
            var welcomeHtml = (CONFIG.context === 'portal' && copy.portalWelcome)
                ? copy.portalWelcome
                : copy.welcome;
            state.history = [];
            el.messages.innerHTML = '';
            appendMessage('bot', welcomeHtml);
        }

        function setLanguage(newLang, shouldResetIfOpen) {
            var normalized = normalizeLang(newLang);
            if (normalized === state.lang) return;
            state.lang = normalized;
            updateUiStrings();
            if (el.messages.children.length > 0 && shouldResetIfOpen !== false) {
                resetConversation();
            }
        }

        function setOpen(open) {
            state.isOpen = open;
            el.win.classList.toggle('is-open', open);
            if (open) {
                el.teaser.classList.remove('is-visible');
                if (el.messages.children.length === 0) {
                    resetConversation();
                }
                setTimeout(function () {
                    el.input.focus();
                }, 150);
            }
        }

        el.launcher.addEventListener('click', function () {
            setOpen(!state.isOpen);
        });

        el.close.addEventListener('click', function () {
            setOpen(false);
        });

        el.reset.addEventListener('click', function () {
            resetConversation();
        });

        el.teaser.addEventListener('click', function (e) {
            if (e.target === el.teaserClose) return;
            setOpen(true);
        });

        el.teaserClose.addEventListener('click', function (e) {
            e.stopPropagation();
            state.teaserDismissed = true;
            el.teaser.classList.remove('is-visible');
        });

        el.langBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var newLang = btn.getAttribute('data-tb-lang');
                if (newLang && newLang !== state.lang) {
                    setLanguage(newLang, true);
                }
            });
        });

        el.form.addEventListener('submit', function (e) {
            e.preventDefault();
            var text = el.input.value.trim();
            if (!text) return;
            el.input.value = '';
            appendMessage('user', '<p>' + escapeHtml(text) + '</p>');
            respondToText(text);
        });

        // Sincronización automática con el selector de idioma de WEBTAKINVES
        window.addEventListener('takyma:languageChanged', function (evt) {
            if (evt && evt.detail && evt.detail.lang) {
                setLanguage(evt.detail.lang, true);
            }
        });

        // Observa cambios en <html lang="..."> por si se cambia desde scripts externos
        if (typeof MutationObserver !== 'undefined') {
            var langObserver = new MutationObserver(function () {
                var htmlLang = document.documentElement.getAttribute('lang');
                if (htmlLang) {
                    setLanguage(htmlLang, false);
                }
            });
            langObserver.observe(document.documentElement, {
                attributes: true,
                attributeFilter: ['lang']
            });
        }

        updateUiStrings();

        if (CONFIG.autoTeaserDelayMs >= 0) {
            setTimeout(function () {
                if (!state.isOpen && !state.teaserDismissed) {
                    el.teaser.classList.add('is-visible');
                }
            }, CONFIG.autoTeaserDelayMs);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initTatianaBot);
    } else {
        initTatianaBot();
    }
})();
