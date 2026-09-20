-- CreateTable
CREATE TABLE `clientes` (
    `id` VARCHAR(191) NOT NULL,
    `tipo` ENUM('PARTICULAR', 'EMPRESA', 'COMUNIDAD', 'ORGANISMO_PUBLICO') NOT NULL DEFAULT 'PARTICULAR',
    `nombre` VARCHAR(191) NOT NULL,
    `telefono` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `direccion` VARCHAR(191) NULL,
    `localidad` VARCHAR(191) NULL,
    `notas` TEXT NULL,
    `activo` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `clientes_nombre_idx`(`nombre`),
    INDEX `clientes_telefono_idx`(`telefono`),
    INDEX `clientes_email_idx`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `obras` (
    `id` VARCHAR(191) NOT NULL,
    `clienteId` VARCHAR(191) NOT NULL,
    `nombre` VARCHAR(191) NOT NULL,
    `direccion` VARCHAR(191) NULL,
    `localidad` VARCHAR(191) NULL,
    `tipo` ENUM('FONTANERIA', 'CLIMATIZACION', 'AEROTERMIA', 'CALDERAS', 'SUELO_RADIANTE', 'SANEAMIENTO', 'VENTILACION', 'REFORMA_INTEGRAL', 'INDUSTRIAL', 'LEGALIZACION', 'OTRO') NOT NULL DEFAULT 'OTRO',
    `estado` ENUM('PRESUPUESTANDO', 'ACEPTADA', 'EN_CURSO', 'TERMINADA', 'CERRADA', 'CANCELADA') NOT NULL DEFAULT 'PRESUPUESTANDO',
    `fechaInicio` DATE NULL,
    `fechaFin` DATE NULL,
    `notas` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `obras_clienteId_idx`(`clienteId`),
    INDEX `obras_estado_idx`(`estado`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `presupuestos` (
    `id` VARCHAR(191) NOT NULL,
    `obraId` VARCHAR(191) NOT NULL,
    `referencia` VARCHAR(191) NULL,
    `fechaEmision` DATE NOT NULL,
    `validezDias` INTEGER NOT NULL DEFAULT 30,
    `validoHasta` DATE NOT NULL,
    `baseCentimos` INTEGER NOT NULL,
    `ivaPorcentaje` INTEGER NOT NULL DEFAULT 21,
    `justificanteIva10` BOOLEAN NOT NULL DEFAULT false,
    `estado` ENUM('PENDIENTE_ENVIO', 'ENVIADO', 'ACEPTADO', 'RECHAZADO') NOT NULL DEFAULT 'PENDIENTE_ENVIO',
    `fechaEnvio` DATE NULL,
    `fechaRespuesta` DATE NULL,
    `notas` TEXT NULL,
    `creadoPorId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `presupuestos_referencia_key`(`referencia`),
    INDEX `presupuestos_obraId_idx`(`obraId`),
    INDEX `presupuestos_estado_fechaEnvio_idx`(`estado`, `fechaEnvio`),
    INDEX `presupuestos_validoHasta_idx`(`validoHasta`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `caducidades` (
    `id` VARCHAR(191) NOT NULL,
    `tipo` ENUM('CARNET_RITE', 'GASES_FLUORADOS', 'SEGURO_RC', 'SEGURO_VEHICULO', 'ITV_VEHICULO', 'PRESTAMO', 'POLIZA', 'OTRO') NOT NULL DEFAULT 'OTRO',
    `titulo` VARCHAR(191) NOT NULL,
    `responsable` VARCHAR(191) NULL,
    `fechaVencimiento` DATE NOT NULL,
    `avisoDias` INTEGER NOT NULL DEFAULT 30,
    `notas` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `caducidades_fechaVencimiento_idx`(`fechaVencimiento`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `expedientes` (
    `id` VARCHAR(191) NOT NULL,
    `obraId` VARCHAR(191) NOT NULL,
    `tipoInstalacion` ENUM('GAS', 'CALEFACCION', 'OTRA') NOT NULL DEFAULT 'GAS',
    `asociacion` VARCHAR(191) NULL,
    `esCampana` BOOLEAN NOT NULL DEFAULT false,
    `estado` ENUM('ABIERTO', 'PRESENTADO', 'CERRADO') NOT NULL DEFAULT 'ABIERTO',
    `notas` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `expedientes_obraId_idx`(`obraId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `expediente_documentos` (
    `id` VARCHAR(191) NOT NULL,
    `expedienteId` VARCHAR(191) NOT NULL,
    `tipo` ENUM('PLANTILLA_DATOS', 'DNI_TITULAR', 'AUTORIZACION', 'FOTO_CHAPA_CALDERA', 'PLANO', 'REFERENCIA_CATASTRAL', 'CONTACTO_TITULAR', 'JUSTIFICANTE_BANCARIO') NOT NULL,
    `recibido` BOOLEAN NOT NULL DEFAULT false,
    `fechaRecepcion` DATE NULL,
    `notas` VARCHAR(191) NULL,

    UNIQUE INDEX `expediente_documentos_expedienteId_tipo_key`(`expedienteId`, `tipo`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `obras` ADD CONSTRAINT `obras_clienteId_fkey` FOREIGN KEY (`clienteId`) REFERENCES `clientes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `presupuestos` ADD CONSTRAINT `presupuestos_obraId_fkey` FOREIGN KEY (`obraId`) REFERENCES `obras`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `presupuestos` ADD CONSTRAINT `presupuestos_creadoPorId_fkey` FOREIGN KEY (`creadoPorId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `expedientes` ADD CONSTRAINT `expedientes_obraId_fkey` FOREIGN KEY (`obraId`) REFERENCES `obras`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `expediente_documentos` ADD CONSTRAINT `expediente_documentos_expedienteId_fkey` FOREIGN KEY (`expedienteId`) REFERENCES `expedientes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
