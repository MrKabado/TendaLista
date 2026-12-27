CREATE TABLE "ProductListVersion" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "version" INTEGER NOT NULL DEFAULT 1,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductListVersion_pkey" PRIMARY KEY ("id")
);

INSERT INTO "ProductListVersion" ("id", "version", "updatedAt")
VALUES (1, 1, CURRENT_TIMESTAMP);
