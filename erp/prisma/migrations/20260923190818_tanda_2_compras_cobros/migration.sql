-- CreateTable
CREATE TABLE `proveedores` (
    `id` VARCHAR(191) NOT NULL,
    `nombre` VARCHAR(191) NOT NULL,
    `telefono` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `notas` TEXT NULL,
    `activo` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `proveedores_nombre_idx`(`nombre`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `gastos` (
    `id` VARCHAR(191) NOT NULL,
    `obraId` VARCHAR(191) NOT NULL,
    `proveedorId` VARCHAR(191) NULL,
    `concepto` VARCHAR(191) NOT NULL,
    `categoria` ENUM('MATERIAL', 'SUBCONTRATA', 'ALQUILER_MAQUINARIA', 'DESPLAZAMIENTO', 'OTRO') NOT NULL DEFAULT 'MATERIAL',
    `tipoDocumento` ENUM('ALBARAN', 'FACTURA', 'TICKET') NOT NULL DEFAULT 'ALBARAN',
    `referenciaDocumento` VARCHAR(191) NULL,
    `fecha` DATE NOT NULL,
    `baseCentimos` INTEGER NOT NULL,
    `ivaPorcentaje` INTEGER NOT NULL DEFAULT 21,
    `vencimientoPago` DATE NULL,
    `fechaPago` DATE NULL,
    `notas` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `gastos_obraId_idx`(`obraId`),
    INDEX `gastos_fechaPago_vencimientoPago_idx`(`fechaPago`, `vencimientoPago`),
    UNIQUE INDEX `gastos_proveedorId_tipoDocumento_referenciaDocumento_key`(`proveedorId`, `tipoDocumento`, `referenciaDocumento`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ofertas_proveedor` (
    `id` VARCHAR(191) NOT NULL,
    `obraId` VARCHAR(191) NOT NULL,
    `proveedorId` VARCHAR(191) NOT NULL,
    `descripcion` VARCHAR(191) NOT NULL,
    `referencia` VARCHAR(191) NULL,
    `fechaSolicitud` DATE NOT NULL,
    `fechaRespuesta` DATE NULL,
    `validaHasta` DATE NULL,
    `importeCentimos` INTEGER NULL,
    `estado` ENUM('SOLICITADA', 'RECIBIDA', 'ELEGIDA', 'DESCARTADA') NOT NULL DEFAULT 'SOLICITADA',
    `notas` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `ofertas_proveedor_obraId_idx`(`obraId`),
    INDEX `ofertas_proveedor_estado_fechaSolicitud_idx`(`estado`, `fechaSolicitud`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cobros` (
    `id` VARCHAR(191) NOT NULL,
    `obraId` VARCHAR(191) NOT NULL,
    `presupuestoId` VARCHAR(191) NULL,
    `concepto` VARCHAR(191) NOT NULL,
    `importeCentimos` INTEGER NOT NULL,
    `fechaVencimiento` DATE NOT NULL,
    `fechaCobro` DATE NULL,
    `referenciaFactura` VARCHAR(191) NULL,
    `notas` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `cobros_obraId_idx`(`obraId`),
    INDEX `cobros_fechaCobro_fechaVencimiento_idx`(`fechaCobro`, `fechaVencimiento`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `gastos` ADD CONSTRAINT `gastos_obraId_fkey` FOREIGN KEY (`obraId`) REFERENCES `obras`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `gastos` ADD CONSTRAINT `gastos_proveedorId_fkey` FOREIGN KEY (`proveedorId`) REFERENCES `proveedores`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ofertas_proveedor` ADD CONSTRAINT `ofertas_proveedor_obraId_fkey` FOREIGN KEY (`obraId`) REFERENCES `obras`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ofertas_proveedor` ADD CONSTRAINT `ofertas_proveedor_proveedorId_fkey` FOREIGN KEY (`proveedorId`) REFERENCES `proveedores`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cobros` ADD CONSTRAINT `cobros_obraId_fkey` FOREIGN KEY (`obraId`) REFERENCES `obras`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cobros` ADD CONSTRAINT `cobros_presupuestoId_fkey` FOREIGN KEY (`presupuestoId`) REFERENCES `presupuestos`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
