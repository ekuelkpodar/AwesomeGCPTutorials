import { ServiceCategory, Difficulty } from "../data/services";

export type ContentProfile = {
  overview: {
    what: string;
    whenToUse: string[];
    whenNotToUse: string[];
    keyConcepts: string[];
    costKnobs: string[];
  };
  setup: {
    console: string[];
    gcloud: string[];
    terraform: string[];
  };
  pricing: string[];
  security: string[];
  patterns: string[];
  examples: string;
  troubleshooting: string[];
  lab: string[];
};

export type ServiceSeed = {
  id: string;
  name: string;
  category: ServiceCategory;
  difficulty: Difficulty;
  tags: string[];
  shortSummary: string;
  profile: keyof typeof profiles;
  freeTierFriendly?: boolean;
  examRelevant?: boolean;
};

const placeholderText = (text: string, seed: ServiceSeed) =>
  text
    .replaceAll("{{name}}", seed.name)
    .replaceAll("{{id}}", seed.id)
    .replaceAll("{{category}}", seed.category);

const bulletsToMarkdown = (title: string, bullets: string[]) =>
  bullets.length
    ? `**${title}**\n${bullets.map((item) => `- ${item}`).join("\n")}\n`
    : "";

const section = (heading: string, content: string) =>
  `### ${heading}\n${content.trim()}\n`;

export const buildSections = (seed: ServiceSeed, profile: ContentProfile) => {
  const overview = [
    bulletsToMarkdown("What it is", [placeholderText(profile.overview.what, seed)]),
    bulletsToMarkdown(
      "When to use",
      profile.overview.whenToUse.map((item) => placeholderText(item, seed)),
    ),
    bulletsToMarkdown(
      "When not to use",
      profile.overview.whenNotToUse.map((item) => placeholderText(item, seed)),
    ),
    bulletsToMarkdown(
      "Key concepts",
      profile.overview.keyConcepts.map((item) => placeholderText(item, seed)),
    ),
    bulletsToMarkdown(
      "Cost knobs",
      profile.overview.costKnobs.map((item) => placeholderText(item, seed)),
    ),
  ].join("\n");

  const setup = [
    bulletsToMarkdown(
      "Console",
      profile.setup.console.map((item) => placeholderText(item, seed)),
    ),
    bulletsToMarkdown(
      "gcloud",
      profile.setup.gcloud.map((item) => placeholderText(item, seed)),
    ),
    bulletsToMarkdown(
      "Terraform",
      profile.setup.terraform.map((item) => placeholderText(item, seed)),
    ),
  ].join("\n");

  const pricing = bulletsToMarkdown(
    "Pricing model",
    profile.pricing.map((item) => placeholderText(item, seed)),
  );

  const security = bulletsToMarkdown(
    "IAM & security",
    profile.security.map((item) => placeholderText(item, seed)),
  );

  const patterns = bulletsToMarkdown(
    "Patterns + when not to use",
    profile.patterns.map((item) => placeholderText(item, seed)),
  );

  const examples = placeholderText(profile.examples, seed);

  const troubleshooting = bulletsToMarkdown(
    "Checklist",
    profile.troubleshooting.map((item) => placeholderText(item, seed)),
  );

  const lab = bulletsToMarkdown(
    "Hands-on checklist",
    profile.lab.map((item) => placeholderText(item, seed)),
  );

  return {
    overview: section("Overview", overview),
    setup: section("Setup", setup),
    pricing: section("Pricing", pricing),
    security: section("Security & IAM", security),
    patterns: section("Reference patterns", patterns),
    examples: section("Examples", examples),
    troubleshooting: section("Troubleshooting", troubleshooting),
    lab: section("Lab", lab),
  };
};

export const buildQuiz = (seed: ServiceSeed, profile: ContentProfile) => {
  const what = placeholderText(profile.overview.what, seed);
  const useCase = profile.overview.whenToUse[0]
    ? placeholderText(profile.overview.whenToUse[0], seed)
    : `Use ${seed.name} when it aligns with your workload`;

  return {
    questions: [
      {
        q: `What best describes ${seed.name}?`,
        choices: [what, `A service unrelated to ${seed.name}`, `Only an on-premises feature`],
        answerIndex: 0,
        explanation: `${seed.name} is ${what}.`,
      },
      {
        q: `When is ${seed.name} a good fit?`,
        choices: [useCase, `For a use case it explicitly discourages`, `Never`],
        answerIndex: 0,
        explanation: useCase,
      },
    ],
    flashcards: [
      { front: `What is ${seed.name}?`, back: what },
      {
        front: `Key cost levers for ${seed.name}`,
        back: profile.overview.costKnobs.map((item) => placeholderText(item, seed)).join("; "),
      },
    ],
  };
};

export const profiles: Record<string, ContentProfile> = {
  serverlessContainers: {
    overview: {
      what: "{{name}} is a serverless container runtime managed by Google Cloud.",
      whenToUse: [
        "HTTP or event-driven services needing autoscaling to zero",
        "Teams wanting container portability without managing clusters",
      ],
      whenNotToUse: [
        "Long-running stateful daemons",
        "Workloads needing kernel-level control (use GKE/Compute Engine)",
      ],
      keyConcepts: ["Revisions and traffic splitting", "Concurrency and min/max instances"],
      costKnobs: ["vCPU/Memory per revision", "Concurrency and instance scaling", "Ingress/egress and request duration"],
    },
    setup: {
      console: ["Enable Cloud Run API", "Deploy container image and set ingress/auth"],
      gcloud: ["gcloud run deploy {{id}} --source . --region=us-central1", "gcloud run services add-iam-policy-binding to grant invoker"],
      terraform: ["google_cloud_run_service with template spec", "Attach service account for least privilege"],
    },
    pricing: ["Billed on vCPU, memory, requests, and duration", "Free tier for requests and CPU-seconds"],
    security: ["Use dedicated service accounts", "Lock down ingress and use HTTPS", "Store secrets in Secret Manager"],
    patterns: ["API workloads behind API Gateway/Load Balancer", "Async processing via Pub/Sub", "Not ideal for sticky state"],
    examples: "```bash\n# Build and deploy\ngcloud run deploy {{id}} --image=gcr.io/$PROJECT_ID/{{id}}:v1 --region=us-central1\n```",
    troubleshooting: ["Check Cloud Run logs for cold start or permission issues", "Confirm service listens on $PORT", "Verify IAM invoker vs unauthenticated settings"],
    lab: ["Deploy hello world", "Add min instances to reduce cold start", "Trigger via Pub/Sub and inspect logs"],
  },
  functions: {
    overview: {
      what: "{{name}} is an event-driven serverless functions platform on Cloud Run technology.",
      whenToUse: ["Lightweight HTTP handlers and background jobs", "Event triggers from Pub/Sub, Storage, or schedules"],
      whenNotToUse: ["Long-running tasks beyond timeout", "Heavy CPU-bound jobs"],
      keyConcepts: ["Triggers (HTTP, Pub/Sub, Eventarc)", "Cold starts and concurrency"],
      costKnobs: ["Invocation count", "Execution time and memory", "Outbound bandwidth"],
    },
    setup: {
      console: ["Enable Cloud Functions and Eventarc", "Create function with trigger and runtime"],
      gcloud: ["gcloud functions deploy {{id}} --gen2 --runtime=nodejs20 --trigger-http --allow-unauthenticated", "Configure invoker bindings"],
      terraform: ["google_cloudfunctions2_function with event_trigger", "Service account and VPC connector as needed"],
    },
    pricing: ["Pay per invocation, memory/CPU time, and egress", "Free tier for invocations and GB-seconds"],
    security: ["Use dedicated runtime service accounts", "Restrict HTTP invokers", "Read secrets from Secret Manager"],
    patterns: ["Event-driven pipelines", "Cron via Cloud Scheduler", "Not for long-running daemons"],
    examples: "```bash\ncat > index.js <<'EOF'\nexports.hello = (req, res) => res.send('Hello from {{name}}');\nEOF\ngcloud functions deploy {{id}} --gen2 --runtime=nodejs20 --entry-point=hello --trigger-http --allow-unauthenticated\n```",
    troubleshooting: ["Check logs for cold starts and IAM errors", "Verify trigger region and runtime", "Ensure response before timeout"],
    lab: ["Deploy HTTP function", "Add Storage trigger", "Secure with IAM invoker"],
  },
  gke: {
    overview: {
      what: "{{name}} is a managed Kubernetes service for orchestrating containers.",
      whenToUse: ["Microservices needing Kubernetes APIs", "Workloads requiring custom node features (GPU, DaemonSets)"],
      whenNotToUse: ["Small stateless services better on Cloud Run", "Teams without Kubernetes operational bandwidth"],
      keyConcepts: ["Node pools, release channels", "Autoscaling (HPA, VPA, cluster autoscaler)"],
      costKnobs: ["Node size/count or Autopilot pod requests", "Control plane fee (Standard)", "Load balancers and egress"],
    },
    setup: {
      console: ["Create Standard or Autopilot cluster", "Enable logging/monitoring and choose private control plane"],
      gcloud: ["gcloud container clusters create-auto {{id}} --region=us-central1", "gcloud container clusters get-credentials {{id}} --region=us-central1"],
      terraform: ["google_container_cluster with node pools", "google_container_node_pool for workload separation"],
    },
    pricing: ["Autopilot bills per pod request; Standard bills per node plus control plane", "Egress and L7/L4 load balancers add cost"],
    security: ["Use Workload Identity", "Enable Binary Authorization", "Prefer private clusters and restrict master access"],
    patterns: ["Platform teams running multiple services", "Batch/GPU workloads scheduled via node pools", "Not ideal for tiny services"],
    examples: "```bash\nkubectl create deployment hello --image=us-docker.pkg.dev/cloudrun/container/hello\nkubectl expose deployment hello --port=8080 --type=LoadBalancer\n```",
    troubleshooting: ["Check node pool health and upgrades", "Inspect Pod events for scheduling issues", "Review NetworkPolicy and firewall rules"],
    lab: ["Create Autopilot cluster", "Deploy app with HPA", "Enable Workload Identity"],
  },
  computeEngine: {
    overview: {
      what: "{{name}} provides IaaS virtual machines with custom machine types and accelerators.",
      whenToUse: ["Lift-and-shift workloads needing OS control", "Latency-sensitive apps requiring custom networking"],
      whenNotToUse: ["Simple stateless services suited for serverless", "Teams avoiding OS patching/maintenance"],
      keyConcepts: ["Machine families, disks, images", "Instance templates and managed instance groups"],
      costKnobs: ["vCPU/RAM and committed use discounts", "Disk type/size", "Spot vs on-demand instances"],
    },
    setup: {
      console: ["Create VM and set OS Login", "Attach disks and startup scripts"],
      gcloud: ["gcloud compute instances create {{id}} --machine-type=e2-standard-2 --zone=us-central1-a", "gcloud compute ssh {{id}} --zone=us-central1-a"],
      terraform: ["google_compute_instance resource", "Instance templates + managed instance group"],
    },
    pricing: ["Per-second billing for vCPU/RAM and disks", "Discounts for sustained/committed use; spot pricing available"],
    security: ["Enable OS Login; avoid project-wide SSH keys", "Use Shielded VMs and minimal scopes", "Patch images regularly"],
    patterns: ["Traditional app servers", "Self-managed databases", "Not ideal for spiky HTTP when serverless fits"],
    examples: "```bash\ngcloud compute instances create {{id}} --machine-type=e2-micro --image-family=debian-12 --image-project=debian-cloud --zone=us-central1-a\n```",
    troubleshooting: ["Check serial console for boot issues", "Review firewall rules", "Verify quotas for CPUs, GPUs, IPs"],
    lab: ["Create VM with OS Login", "Attach/resize disk", "Create instance template + MIG"],
  },
  batch: {
    overview: {
      what: "{{name}} is a managed service for batch job orchestration on Compute Engine or GKE.",
      whenToUse: ["Parallel workloads and render/ML preprocessing", "Spot-friendly batch jobs"],
      whenNotToUse: ["Latency-sensitive online serving", "Stateful services needing long-lived nodes"],
      keyConcepts: ["Jobs, task groups, allocation policies", "Spot vs on-demand placement"],
      costKnobs: ["Machine types/accelerators", "Spot selection", "Data locality and image caching"],
    },
    setup: {
      console: ["Enable Batch API", "Create job template with image and network"],
      gcloud: ["gcloud batch jobs submit {{id}} --location=us-central1 --config=job.yaml", "Define taskGroups with runnable containers"],
      terraform: ["google_batch_job resource", "Service account and network configuration"],
    },
    pricing: ["Pay for underlying compute/storage", "No separate Batch control-plane fee"],
    security: ["Use least-privilege service accounts", "Restrict image sources", "Isolate jobs via VPC"],
    patterns: ["Media rendering, genomics, simulations", "Burst compute with spot"],
    examples: "```yaml\n# job.yaml\nallocationPolicy:\n  instances:\n  - policy:\n      machineType: e2-standard-4\ntaskGroups:\n- taskCount: 2\n  taskSpec:\n    runnables:\n    - container:\n        imageUri: gcr.io/$PROJECT_ID/batch-job:latest\n```\n```bash\ngcloud batch jobs submit {{id}} --location=us-central1 --config=job.yaml\n```",
    troubleshooting: ["Check task logs in Cloud Logging", "Validate image access", "Verify quotas for CPUs/GPU"],
    lab: ["Submit a container job", "Switch to spot VMs", "Export logs to BigQuery"],
  },
  appEngine: {
    overview: {
      what: "{{name}} is a managed platform-as-a-service for web apps with automatic scaling.",
      whenToUse: ["12-factor web apps", "Gradual modernization with minimal ops"],
      whenNotToUse: ["Custom container images needing OS tweaks", "Low-level networking control"],
      keyConcepts: ["Standard vs Flexible environments", "Versions and traffic splitting"],
      costKnobs: ["Instance class and scaling settings", "Egress and services per version"],
    },
    setup: {
      console: ["Enable App Engine and select region", "Deploy first service and configure traffic split"],
      gcloud: ["gcloud app create --region=us-central", "gcloud app deploy"],
      terraform: ["google_app_engine_application", "google_app_engine_service deployments"],
    },
    pricing: ["Standard billed per instance class; Flexible billed by underlying VM", "Egress and additional services apply"],
    security: ["IAM roles for deployers", "Use IAP or firewall rules to restrict", "Secrets via Secret Manager"],
    patterns: ["Multi-service apps with versioned rollouts", "Not for custom kernels"],
    examples: "```yaml\nruntime: nodejs20\nhandlers:\n- url: /\n  script: auto\n```\n```bash\ngcloud app deploy\n```",
    troubleshooting: ["Check logs for startup latency", "Verify region lock and quotas", "Review traffic splitting rules"],
    lab: ["Deploy hello world", "Split traffic between versions", "Enable IAP"]
  },
  accelerator: {
    overview: {
      what: "{{name}} provides access to GPUs or TPUs for compute-intensive jobs.",
      whenToUse: ["ML training/inference requiring accelerators", "HPC or rendering"],
      whenNotToUse: ["Lightweight web services", "Unsupported drivers or kernels"],
      keyConcepts: ["Accelerator types and quotas", "Driver/toolchain installation"],
      costKnobs: ["Accelerator hours by type", "Machine type pairing", "Spot vs on-demand"],
    },
    setup: {
      console: ["Check regional availability and quotas", "Create VM or node pool with accelerator"],
      gcloud: ["gcloud compute instances create {{id}} --accelerator=type=nvidia-tesla-t4,count=1 --zone=us-central1-a", "Install drivers via CLI or DaemonSet"],
      terraform: ["guest_accelerator block on compute instance", "GKE node pool with GPU configuration"],
    },
    pricing: ["Per-accelerator-hour pricing", "Underlying VM/storage/egress still apply"],
    security: ["Restrict image sources", "Use VPC-SC for data protection", "Limit service account privileges"],
    patterns: ["GKE GPU pools", "Vertex AI custom training", "Not for bursty HTTP"],
    examples: "```bash\ngcloud compute instances create gpu-node --accelerator=type=nvidia-tesla-t4,count=1 --zone=us-central1-a\n```",
    troubleshooting: ["Verify driver/CUDA versions", "Check accelerator quotas", "Monitor thermals and throttling"],
    lab: ["Request GPU quota", "Create GPU VM and run CUDA sample", "Test spot vs on-demand cost"],
  },
  blockStorage: {
    overview: {
      what: "{{name}} offers durable block storage for VMs and GKE.",
      whenToUse: ["Attachable disks for stateful workloads", "Predictable latency block storage"],
      whenNotToUse: ["Shared file workloads across many nodes", "Object storage use cases"],
      keyConcepts: ["Disk tiers (balanced, SSD, extreme)", "Snapshots and replication"],
      costKnobs: ["Provisioned size and tier", "Snapshot storage", "Replication/egress"],
    },
    setup: {
      console: ["Create disk and attach to VM", "Configure snapshot schedules"],
      gcloud: ["gcloud compute disks create {{id}}-disk --type=pd-balanced --size=200GB --zone=us-central1-a", "gcloud compute instances attach-disk vm-1 --disk={{id}}-disk"],
      terraform: ["google_compute_disk and attached_disk", "PersistentVolume in GKE"],
    },
    pricing: ["Per GB-month by tier", "Snapshots billed separately"],
    security: ["Default encryption; use CMEK for control", "Restrict snapshot/image IAM", "Use VPC-SC for sensitive disks"],
    patterns: ["Stateful sets on GKE", "Lift-and-shift databases", "Not for multi-writer file sharing"],
    examples: "```bash\ngcloud compute disks create data-disk --type=pd-balanced --size=50GB --zone=us-central1-a\n```",
    troubleshooting: ["Check performance vs tier", "Verify mounts after reboot", "Ensure snapshot permissions"],
    lab: ["Create and attach disk", "Snapshot and restore", "Compare balanced vs SSD performance"],
  },
  localSsd: {
    overview: {
      what: "{{name}} provides low-latency ephemeral NVMe storage attached to hosts.",
      whenToUse: ["Scratch space needing very high IOPS", "Caches that tolerate data loss"],
      whenNotToUse: ["Durable data", "Workloads requiring snapshots"],
      keyConcepts: ["Ephemeral lifecycle", "Placement constraints", "RAID/format at boot"],
      costKnobs: ["Number of devices", "Machine type compatibility", "Runtime hours"],
    },
    setup: {
      console: ["Select local SSD when creating VM", "Format/mount via startup scripts"],
      gcloud: ["gcloud compute instances create {{id}} --local-ssd interface=nvme --zone=us-central1-a", "Add formatting in metadata startup script"],
      terraform: ["local_ssd block on google_compute_instance", "Automate mounting"],
    },
    pricing: ["Hourly charge per device", "Only with compatible machine types"],
    security: ["Ephemeral; rely on app-level encryption if needed", "Platform handles wipe on deprovision"],
    patterns: ["Cache/temp for databases", "Batch scratch disks"],
    examples: "```bash\ngcloud compute instances create fast-vm --local-ssd interface=nvme --machine-type=n2-standard-4 --zone=us-central1-a\n```",
    troubleshooting: ["Verify device presence and format", "Handle data recreation after maintenance", "Check quotas"],
    lab: ["Create VM with local SSD", "Benchmark with fio", "Observe data loss after stop/start"],
  },
  migration: {
    overview: {
      what: "{{name}} helps plan and assess migrations into Google Cloud.",
      whenToUse: ["Inventory and TCO assessments", "Right-sizing before migration"],
      whenNotToUse: ["As the runtime platform itself", "When sizing is already finalized"],
      keyConcepts: ["Discovery and assessment", "Wave planning"],
      costKnobs: ["Generally free tooling", "Network egress during data collection"],
    },
    setup: {
      console: ["Deploy collectors and connect sources", "Run assessments and export reports"],
      gcloud: ["gcloud migrationcenter assets list --location=us-central1", "Automate exports"],
      terraform: ["Manage projects/IAM for collectors", "Integrate outputs with dashboards"],
    },
    pricing: ["Tooling often free; pay for data transfer and storage", "Professional services optional"],
    security: ["Read-only collectors", "Secure connectivity and IAM separation"],
    patterns: ["Pre-migration planning", "Baseline for modernization roadmaps"],
    examples: "```bash\ngcloud migrationcenter assets list --location=us-central1\n```",
    troubleshooting: ["Check connector health", "Validate credentials", "Ensure time sync"],
    lab: ["Create sample assessment", "Export sizing report", "Map to target GCE shapes"],
  },
  migrateToVMs: {
    overview: {
      what: "{{name}} automates lift-and-shift migrations of VMs into Compute Engine.",
      whenToUse: ["Move on-prem/other cloud VMs with minimal change", "Pilot migrations before modernization"],
      whenNotToUse: ["Apps better modernized to containers", "Unsupported OS/kernel"],
      keyConcepts: ["Replication appliances and cutovers", "Runbook planning"],
      costKnobs: ["Replication egress", "Target VM sizing and disk choices"],
    },
    setup: {
      console: ["Deploy replication appliance", "Configure waves and cutovers"],
      gcloud: ["Monitor migration operations via CLI", "Grant limited IAM roles"],
      terraform: ["Provision target networks/projects", "Manage IAM for migration roles"],
    },
    pricing: ["Tooling typically free; pay for target compute/storage", "Source egress applies"],
    security: ["Restrict service accounts", "Encrypt disks with CMEK", "Limit appliance access"],
    patterns: ["Phased migration waves", "Test cutovers before production"],
    examples: "```bash\ngcloud migrate operations list --project=$PROJECT_ID\n```",
    troubleshooting: ["Check replication status", "Validate firewall rules", "Align DNS cutover"],
    lab: ["Plan a wave", "Execute test cutover", "Validate rollback"],
  },
  migrateToContainers: {
    overview: {
      what: "{{name}} helps containerize VM workloads for GKE or Cloud Run.",
      whenToUse: ["Modernizing apps into containers", "Reducing OS management overhead"],
      whenNotToUse: ["Apps tied to hardware", "Straightforward lift to VM is faster"],
      keyConcepts: ["Assessment and container build", "Target runtime selection"],
      costKnobs: ["Build time and storage", "Target runtime cost"],
    },
    setup: {
      console: ["Assess workload", "Generate container and deploy to target"],
      gcloud: ["Push images to Artifact Registry", "Automate deployment"],
      terraform: ["Provision target Cloud Run/GKE and Artifact Registry", "IAM for builders/deployers"],
    },
    pricing: ["Tooling largely free; pay for build resources and runtime", "Network/storage during migration"],
    security: ["Scan images for vulnerabilities", "Least-privilege deployers", "Secure Artifact Registry"],
    patterns: ["Parallel run old VM vs new container", "Use Cloud Build/Deploy pipelines"],
    examples: "```bash\n# Build container and push to Artifact Registry\ndocker build -t $REGION-docker.pkg.dev/$PROJECT/repo/{{id}}:v1 .\n```",
    troubleshooting: ["Check container logs for missing deps", "Ensure resource limits", "Test config/secret injection"],
    lab: ["Containerize a sample app", "Deploy to Cloud Run", "Scan the image"],
  },
  objectStorage: {
    overview: {
      what: "{{name}} is globally available object storage for unstructured data.",
      whenToUse: ["Static assets, backups, data lakes", "Serving content with lifecycle policies"],
      whenNotToUse: ["High-IOPS block needs", "POSIX file locking"],
      keyConcepts: ["Buckets and storage classes", "Lifecycle and retention policies"],
      costKnobs: ["Storage class/location", "Egress and retrieval", "Operations at scale"],
    },
    setup: {
      console: ["Create bucket with region/dual-region", "Set lifecycle and access control"],
      gcloud: ["gsutil mb -l us-central1 gs://{{id}}-demo", "gsutil iam ch allUsers:objectViewer gs://{{id}}-demo (for public assets only)"],
      terraform: ["google_storage_bucket with lifecycle", "CMEK and uniform bucket-level access"],
    },
    pricing: ["Per-GB storage by class", "Operations and egress"],
    security: ["Prefer IAM over ACLs", "Use CMEK and retention locks", "Audit via Cloud Audit Logs"],
    patterns: ["Static site + Cloud CDN", "Data lake landing zone", "Not for transactional block/file"],
    examples: "```bash\necho 'hello' > hello.txt\ngsutil cp hello.txt gs://{{id}}-demo\n```",
    troubleshooting: ["Check IAM vs ACL", "Review retention blocking deletes", "Requester-pays settings"],
    lab: ["Create bucket with lifecycle", "Enable versioning and restore", "Serve an object behind CDN"],
  },
  fileStorage: {
    overview: {
      what: "{{name}} is managed NFS file storage for VMs and GKE.",
      whenToUse: ["Shared POSIX file systems", "Regional low-latency file workloads"],
      whenNotToUse: ["Massive object storage", "Extreme IOPS block workloads"],
      keyConcepts: ["Capacity tiers", "Mount targets and exports"],
      costKnobs: ["Provisioned TB and tier", "Replication type", "Cross-zone/region access"],
    },
    setup: {
      console: ["Create instance and file share", "Allow networks"],
      gcloud: ["gcloud filestore instances create {{id}} --tier=STANDARD --file-share=name=\"data\",capacity=2TB --network=name=default --zone=us-central1-a", "Mount via NFS"],
      terraform: ["google_filestore_instance", "Network and authorized clients"],
    },
    pricing: ["Per provisioned capacity and tier", "Egress for cross-region mounts"],
    security: ["Restrict networks/exports", "Use CMEK", "VPC-SC for data exfiltration protection"],
    patterns: ["Shared content repos", "GKE stateful sets needing POSIX"],
    examples: "```bash\nsudo mount -t nfs -o vers=4.1 <IP>:/data /mnt/data\n```",
    troubleshooting: ["Check firewall for NFS", "Monitor throughput vs tier", "Client limits (fds/nproc)"],
    lab: ["Create Filestore", "Mount and benchmark", "Snapshot and restore"],
  },
  backup: {
    overview: {
      what: "{{name}} provides managed backup and disaster recovery for cloud workloads.",
      whenToUse: ["Policy-based protection for VMs/GKE", "Cross-region backup requirements"],
      whenNotToUse: ["Pure application-level export needs", "DIY backups without SLA"],
      keyConcepts: ["Backup plans and retention", "Application-consistent vs crash-consistent"],
      costKnobs: ["Protected capacity", "Snapshot storage and replication", "Retention length"],
    },
    setup: {
      console: ["Create vault/policy", "Attach resources to policy"],
      gcloud: ["gcloud backup-dr backups create --backup-plan=plan-1 --resource=projects/$PROJECT/instances/app-vm", "Monitor backup jobs"],
      terraform: ["Manage backup plans/resources", "IAM for operators/auditors"],
    },
    pricing: ["Charged per protected capacity and storage", "Cross-region replication adds egress"],
    security: ["Separate operator vs admin roles", "Use CMEK", "Audit backup/restore events"],
    patterns: ["Policy-driven protection", "Restore drills in isolated projects"],
    examples: "```bash\ngcloud backup-dr backups list --backup-plan=plan-1\n```",
    troubleshooting: ["Check permissions on source", "Validate schedules/time zones", "Review retention to avoid expiry"],
    lab: ["Create backup plan", "Run/restore backup", "Enable alerts on failure"],
  },
  transfer: {
    overview: {
      what: "{{name}} moves data between storage locations on-prem, other clouds, or Cloud Storage.",
      whenToUse: ["Bulk or recurring transfers", "Checksum-verified migrations"],
      whenNotToUse: ["Low-latency replication", "Single small copies where gsutil suffices"],
      keyConcepts: ["Agents, jobs, schedules", "Bandwidth controls and filters"],
      costKnobs: ["Source egress", "Transfer frequency/concurrency", "Appliance rental for offline"],
    },
    setup: {
      console: ["Define source/destination and schedule", "Deploy agents for on-prem"],
      gcloud: ["gcloud transfer jobs create gs://src gs://dst --name={{id}}-job", "Install/register transfer agents"],
      terraform: ["google_storage_transfer_job", "IAM for buckets and agents"],
    },
    pricing: ["Service is free; pay for egress and ops", "Transfer Appliance rental for offline moves"],
    security: ["Least-privilege service accounts", "TLS and restricted agent hosts"],
    patterns: ["One-time migrations", "Recurring sync for data lakes"],
    examples: "```bash\ngcloud transfer jobs create gs://old gs://new --name={{id}}-sync\n```",
    troubleshooting: ["Check agent health/firewall", "Review include/exclude rules", "Validate schedule time zones"],
    lab: ["Create scheduled transfer", "Throttle bandwidth", "Test delete behavior"]
  },
  relationalDb: {
    overview: {
      what: "{{name}} is a managed relational database service.",
      whenToUse: ["OLTP workloads needing managed Postgres/MySQL/SQL Server", "Apps needing HA and backups"],
      whenNotToUse: ["Massive horizontal scale (use Spanner)", "Document/NoSQL patterns"],
      keyConcepts: ["Instances/databases/users", "HA/replicas and backups"],
      costKnobs: ["vCPU/RAM and storage type", "HA/replica count", "IOPS and egress"],
    },
    setup: {
      console: ["Create instance (engine, region)", "Configure connections (private IP)"],
      gcloud: ["gcloud sql instances create {{id}} --tier=db-custom-2-7680 --region=us-central1", "gcloud sql users create app --instance={{id}}"],
      terraform: ["google_sql_database_instance", "google_sql_user/database resources"],
    },
    pricing: ["Compute and storage billed hourly", "Backups/replicas/egress add cost"],
    security: ["Use IAM DB Auth or managed users", "Private IP and SSL/TLS", "Secrets in Secret Manager"],
    patterns: ["Transactional apps", "Read replicas for scale", "Not for large analytics"],
    examples: "```bash\n./cloud-sql-proxy --port 5432 $PROJECT:us-central1:{{id}}\n```",
    troubleshooting: ["Check connection limits", "Monitor storage and slow queries", "Review maintenance/failover events"],
    lab: ["Create instance/db", "Enable PITR", "Connect via private IP"],
  },
  spanner: {
    overview: {
      what: "{{name}} is a globally distributed relational database with strong consistency.",
      whenToUse: ["Large-scale relational workloads", "Multi-region availability with low RPO/RTO"],
      whenNotToUse: ["Small workloads sensitive to base cost", "Heavy analytics better in BigQuery"],
      keyConcepts: ["Processing units/nodes", "Leader regions and partitions", "Commit timestamps"],
      costKnobs: ["Processing units", "Storage/backups", "Inter-region traffic"],
    },
    setup: {
      console: ["Create instance (regional/multi-region)", "Create DB and schema"],
      gcloud: ["gcloud spanner instances create {{id}} --config=regional-us-central1 --processing-units=100", "gcloud spanner databases create demo --instance={{id}}"],
      terraform: ["google_spanner_instance and database", "IAM for database roles"],
    },
    pricing: ["Compute capacity, storage, backups", "Inter-region replication charges"],
    security: ["Fine-grained IAM and CMEK", "VPC-SC for regulated data"],
    patterns: ["Financial/retail systems needing global consistency", "Gaming/IoT state", "Not ideal for tiny dev/test"],
    examples: "```sql\nCREATE TABLE Orders (\n  OrderId STRING(36) NOT NULL,\n  CreatedAt TIMESTAMP NOT NULL OPTIONS (allow_commit_timestamp=true)\n) PRIMARY KEY (OrderId);\n```",
    troubleshooting: ["Check query plans for hotspots", "Monitor leader placement/latency", "Track storage growth"],
    lab: ["Create Spanner with 100 PUs", "Load sample data", "Test multi-region reads"],
  },
  firestore: {
    overview: {
      what: "{{name}} is a serverless NoSQL document database with realtime sync.",
      whenToUse: ["Mobile/web backends needing realtime", "Event-driven JSON-style data"],
      whenNotToUse: ["Large analytical scans", "Complex relational joins"],
      keyConcepts: ["Collections/documents", "Indexes and security rules"],
      costKnobs: ["Document ops", "Storage and indexes", "Egress for listeners"],
    },
    setup: {
      console: ["Create database (Native) in region", "Define rules and indexes"],
      gcloud: ["gcloud firestore databases create --region=us-central1", "gcloud firestore import gs://bucket/export"],
      terraform: ["google_firestore_database", "google_firestore_index"],
    },
    pricing: ["Operations-based pricing plus storage/egress", "Indexes add storage/write cost"],
    security: ["Security rules and App Check", "Service accounts for admin tasks"],
    patterns: ["Realtime collaboration", "Triggers with Cloud Functions"],
    examples: "```javascript\nawait db.collection('notes').add({ title: 'Hello', createdAt: Timestamp.now() });\n```",
    troubleshooting: ["Check index errors", "Avoid hot partitions", "Review rules with simulator"],
    lab: ["Create collection", "Write rule", "Add composite index"],
  },
  bigtable: {
    overview: {
      what: "{{name}} is a wide-column NoSQL database for large-scale low-latency access.",
      whenToUse: ["Time-series and IoT telemetry", "High-throughput key/value"],
      whenNotToUse: ["Complex joins/transactions", "Small datasets where cost efficiency matters"],
      keyConcepts: ["Tables, column families", "Hotspot avoidance via row key design"],
      costKnobs: ["Node count/storage", "Replication topology", "Egress"],
    },
    setup: {
      console: ["Create instance (production/development)", "Create tables and families"],
      gcloud: ["gcloud bigtable instances create {{id}} --cluster=cluster-1 --cluster-zone=us-central1-b --display-name='Demo' --instance-type=DEVELOPMENT", "gcloud bigtable tables create telemetry --instance={{id}}"],
      terraform: ["google_bigtable_instance and table", "App profile configuration"],
    },
    pricing: ["Pay for nodes and storage", "Egress and replication add cost"],
    security: ["IAM roles and access tokens", "CMEK support", "VPC-SC for data exfiltration limits"],
    patterns: ["Time-series ingestion", "Key/value lookups at scale"],
    examples: "```bash\ncbt -project $PROJECT -instance {{id}} set telemetry sensor1 reading=42\n```",
    troubleshooting: ["Check key design for hotspots", "Monitor node utilization", "Verify app profile routing"],
    lab: ["Create dev instance", "Design row key and load sample", "Scale nodes up/down"],
  },
  cache: {
    overview: {
      what: "{{name}} is managed in-memory caching (Redis or Memcached).",
      whenToUse: ["Low-latency caches", "Session storage and rate limiting"],
      whenNotToUse: ["Primary durable database", "Large datasets beyond memory"],
      keyConcepts: ["Node sizes and tiers", "Eviction policies and persistence options"],
      costKnobs: ["Memory size", "High availability", "Network egress"],
    },
    setup: {
      console: ["Create instance with tier", "Configure authorized network"],
      gcloud: ["gcloud redis instances create {{id}} --size=5 --region=us-central1", "gcloud memcache instances create {{id}} --node-count=2 --region=us-central1"],
      terraform: ["google_redis_instance or google_memcache_instance", "VPC peering setup"],
    },
    pricing: ["Per GB-hour and network", "HA tiers cost more"],
    security: ["Private service access", "IAM for administrators", "No internet exposure"],
    patterns: ["Caching layer for apps", "Pub/Sub + cache invalidation"],
    examples: "```bash\nredis-cli -h <host> set hello world\n```",
    troubleshooting: ["Monitor memory/evictions", "Check connection limits", "Validate peering"],
    lab: ["Create cache", "Connect from GCE", "Set eviction policy and observe"],
  },
  dbMigration: {
    overview: {
      what: "{{name}} migrates databases into managed services with minimal downtime.",
      whenToUse: ["Move MySQL/Postgres into Cloud SQL or AlloyDB", "Continuous replication during cutover"],
      whenNotToUse: ["Unsupported engines", "Massive schema rewrites without prep"],
      keyConcepts: ["Connection profiles", "Migration jobs (continuous vs one-time)"],
      costKnobs: ["Network egress", "Migration duration", "Source performance impact"],
    },
    setup: {
      console: ["Create source/target connection profiles", "Run migration job and monitor"],
      gcloud: ["gcloud database-migration services create --display-name={{id}}", "gcloud database-migration migration-jobs create ..."],
      terraform: ["google_database_migration_service_connection_profile", "Migration job resources"],
    },
    pricing: ["Service often no extra fee; pay for source egress and target resources"],
    security: ["Secure source connections (SSL)", "Least-privilege accounts", "Rotate secrets in Secret Manager"],
    patterns: ["Continuous replication then cutover", "Testing migrations in staging"],
    examples: "```bash\ngcloud database-migration connection-profiles describe {{id}}\n```",
    troubleshooting: ["Check connectivity/firewalls", "Validate replication slots/logging", "Monitor lag"],
    lab: ["Create connection profiles", "Run a test migration", "Perform cutover"]
  },
  dataWarehouse: {
    overview: {
      what: "{{name}} is a serverless enterprise data warehouse.",
      whenToUse: ["Analytics at scale with SQL", "Federated queries across storage"],
      whenNotToUse: ["OLTP workloads", "Millisecond key/value access"],
      keyConcepts: ["Datasets/tables", "Slots vs on-demand", "Partitioning and clustering"],
      costKnobs: ["On-demand bytes processed or slot reservations", "Storage (active/long-term)", "Streaming inserts and data transfer"],
    },
    setup: {
      console: ["Create datasets and tables", "Enable default encryption policy"],
      gcloud: ["bq mk --dataset $PROJECT:analytics", "bq query --nouse_legacy_sql 'SELECT 1'"],
      terraform: ["google_bigquery_dataset/table", "Reservation resources for slots"],
    },
    pricing: ["On-demand query bytes or flat-rate slots", "Storage and streaming ingestion", "Data transfer and egress"],
    security: ["IAM at dataset/table level", "Row-level and column-level security", "CMEK and VPC-SC"],
    patterns: ["ELT into BigQuery", "Looker/BI consumption", "Not for OLTP"],
    examples: "```sql\nSELECT name, COUNT(*) FROM `project.analytics.events` GROUP BY name LIMIT 5;\n```",
    troubleshooting: ["Review slot utilization", "Check partition pruning", "Monitor reservations and errors"],
    lab: ["Create dataset/table", "Run partitioned query", "Set column-level access"],
  },
  dataTransfer: {
    overview: {
      what: "{{name}} moves data into analytical stores via managed transfer or CDC.",
      whenToUse: ["Scheduled transfers from SaaS or buckets", "Change data capture into BigQuery"],
      whenNotToUse: ["Ultra-low-latency replication", "Unsupported sources"],
      keyConcepts: ["Transfer configs or streams", "Backfill and schemas"],
      costKnobs: ["Data volume transferred", "Streaming vs batch", "Egress from source"],
    },
    setup: {
      console: ["Configure transfer/stream source and schedule", "Set destination dataset and service account"],
      gcloud: ["bq mk --transfer_config ...", "gcloud datastream streams create ..."],
      terraform: ["google_bigquery_data_transfer_config", "google_datastream_stream"],
    },
    pricing: ["Per-byte processed/streamed", "Source egress may apply"],
    security: ["Service accounts with minimal scopes", "Private connectivity when possible", "CMEK for destinations"],
    patterns: ["Nightly SaaS transfers", "CDC from transactional DBs"],
    examples: "```bash\nbq mk --transfer_config --data-source=google_ads --target-dataset=ads_raw --display-name={{id}}\n```",
    troubleshooting: ["Check transfer logs and schedules", "Validate schemas and backfill", "Monitor stream lag"],
    lab: ["Create scheduled transfer", "Enable notifications", "Validate CDC pipeline"],
  },
  bi: {
    overview: {
      what: "{{name}} provides BI modeling and dashboards.",
      whenToUse: ["Semantic modeling on BigQuery", "Operational dashboards and governed metrics"],
      whenNotToUse: ["Ad-hoc heavy data prep without warehouse", "Ultra-custom viz requiring custom frontend"],
      keyConcepts: ["Models/Explores", "Permissions and governed content"],
      costKnobs: ["Underlying BigQuery queries", "Schedules and extracts", "User licensing where applicable"],
    },
    setup: {
      console: ["Connect to BigQuery", "Publish Looks/Explores"],
      gcloud: ["Manage connections and deployments via API", "Automate content export"],
      terraform: ["Provision connections and roles", "Manage folders and schedules"],
    },
    pricing: ["Backed by BigQuery costs", "Platform licensing/slots depending on edition"],
    security: ["Model-level access controls", "Row-level security", "SSO/SCIM integration"],
    patterns: ["Executive dashboards", "Self-service governed metrics"],
    examples: "```text\nExplore events; create dashboard with filters on region and product.\n```",
    troubleshooting: ["Check query cost and caching", "Validate permissions", "Monitor schedules"],
    lab: ["Connect to dataset", "Build a simple dashboard", "Add row-level security"],
  },
  dataflow: {
    overview: {
      what: "{{name}} is a managed Apache Beam runner for batch and streaming pipelines.",
      whenToUse: ["ETL/ELT pipelines", "Streaming transformations"],
      whenNotToUse: ["Tiny one-off scripts", "Ultra-low-latency sub-second pipelines"],
      keyConcepts: ["PCollections, windows, triggers", "Autoscaling workers"],
      costKnobs: ["Worker types and autoscaling", "Streaming engine usage", "Shuffle and egress"],
    },
    setup: {
      console: ["Create job from template or flex template", "Set staging buckets and parameters"],
      gcloud: ["gcloud dataflow jobs run {{id}} --gcs-location=gs://templates/dataflow/template", "Use flex templates for custom images"],
      terraform: ["Launch templates via modules", "IAM for Dataflow service account"],
    },
    pricing: ["Pay for worker compute and storage", "Streaming engine and shuffle cost"],
    security: ["Dedicated service accounts", "VPC-SC for staging buckets", "Secret Manager for credentials"],
    patterns: ["Streaming from Pub/Sub to BigQuery", "Batch file processing"],
    examples: "```bash\ngcloud dataflow jobs run {{id}} --gcs-location=gs://dataflow-templates/latest/Stream_GCS_to_BigQuery --parameters inputFilePattern=gs://bucket/*.json,outputTable=$PROJECT:ds.table\n```",
    troubleshooting: ["Check job metrics and logs", "Inspect backpressure", "Validate service account permissions"],
    lab: ["Run template job", "Add windowing and triggers", "Enable Flex Template"],
  },
  dataproc: {
    overview: {
      what: "{{name}} is managed Spark/Hadoop clusters (and serverless mode for jobs).",
      whenToUse: ["Lift-and-shift Spark or Hadoop", "Custom JAR/PySpark workloads"],
      whenNotToUse: ["Pure SQL analytics better on BigQuery", "Long-lived idle clusters"],
      keyConcepts: ["Clusters, autoscaling, initialization actions", "Serverless batch and interactive"],
      costKnobs: ["Worker count/size", "Preemptible workers", "Idle time"],
    },
    setup: {
      console: ["Create cluster or serverless batch", "Configure initialization actions"],
      gcloud: ["gcloud dataproc clusters create {{id}} --region=us-central1 --single-node", "gcloud dataproc batches submit spark --class org.example.App --region=us-central1 --batch={{id}}"],
      terraform: ["google_dataproc_cluster", "google_dataproc_batch"],
    },
    pricing: ["Pay for GCE resources plus Dataproc fee", "Serverless billed per vCPU/memory seconds"],
    security: ["Use service accounts and Kerberos if needed", "Private IP and VPC-SC", "Bucket CMEK for staging"],
    patterns: ["Spark ETL", "Jupyter/Zeppelin notebooks", "Serverless jobs for sporadic workloads"],
    examples: "```bash\ngcloud dataproc clusters create {{id}} --region=us-central1 --single-node\n```",
    troubleshooting: ["Check YARN/Spark logs", "Validate staging bucket permissions", "Monitor idle clusters"],
    lab: ["Create single-node cluster", "Submit PySpark job", "Try serverless batch"],
  },
  dataplex: {
    overview: {
      what: "{{name}} provides governance for data lakes across storage and BigQuery.",
      whenToUse: ["Organizing zones/lakes", "Applying policies/catalog across datasets"],
      whenNotToUse: ["Small single-bucket projects", "Pure pipeline orchestration"],
      keyConcepts: ["Lakes, zones, assets", "Data quality and discovery"],
      costKnobs: ["Metadata storage", "Data quality scan frequency", "Serverless Spark usage"],
    },
    setup: {
      console: ["Create lake/zones", "Register assets from GCS/BigQuery"],
      gcloud: ["gcloud dataplex lakes create {{id}} --location=us-central1", "gcloud dataplex assets create ..."],
      terraform: ["google_dataplex_lake/zone/asset", "Data quality scan configs"],
    },
    pricing: ["Charged for metadata governance and scans", "Serverless Spark billed separately"],
    security: ["IAM on lakes/zones", "Data lineage and audit logs", "Tag-based access"],
    patterns: ["Curated vs raw zones", "Policy-based access across projects"],
    examples: "```bash\ngcloud dataplex lakes list --location=us-central1\n```",
    troubleshooting: ["Check asset discovery status", "Validate service accounts", "Review data quality scan logs"],
    lab: ["Create lake and asset", "Attach tag template", "Run data quality check"],
  },
  composer: {
    overview: {
      what: "{{name}} is a managed Apache Airflow service for workflow orchestration.",
      whenToUse: ["Complex DAG-based orchestration", "Hybrid environments needing operators"],
      whenNotToUse: ["Simple linear jobs (use Cloud Scheduler/Dataflow)", "Real-time event pipelines"],
      keyConcepts: ["DAGs, schedulers, workers", "Environments and upgrades"],
      costKnobs: ["Environment size", "Worker autoscaling", "Network egress"],
    },
    setup: {
      console: ["Create Composer environment", "Deploy DAGs via bucket"],
      gcloud: ["gcloud composer environments create {{id}} --location=us-central1", "gcloud composer environments storage dags import ..."],
      terraform: ["google_composer_environment", "IAM for Airflow access"],
    },
    pricing: ["Environment resources plus GKE/DB components", "Network/egress"],
    security: ["Airflow role-based auth", "Private environments", "Secret backends"],
    patterns: ["Cross-service orchestration", "Data pipelines coordination"],
    examples: "```python\nwith DAG('sample', schedule='@daily') as dag:\n    ...\n```",
    troubleshooting: ["Check task logs", "Monitor scheduler health", "Review env upgrades"],
    lab: ["Create environment", "Deploy simple DAG", "Set up connections/variables"],
  },
  dataFusion: {
    overview: {
      what: "{{name}} is a visual ETL/ELT and integration service built on CDAP.",
      whenToUse: ["Drag-and-drop pipelines", "Hybrid sources with connectors"],
      whenNotToUse: ["Very custom code pipelines", "Ultra-low-latency stream processing"],
      keyConcepts: ["Pipelines, namespaces", "Wrangler and plugins"],
      costKnobs: ["Instance size", "Pipeline run resources", "Data egress"],
    },
    setup: {
      console: ["Create instance", "Design pipeline and publish"],
      gcloud: ["gcloud data-fusion instances create {{id}} --type=enterprise --region=us-central1", "Use REST API to deploy pipelines"],
      terraform: ["google_data_fusion_instance", "IAM for integration"],
    },
    pricing: ["Instance hourly cost", "Dataproc/Dataflow resources used by pipelines"],
    security: ["Private IP for sensitive data", "Service accounts per pipeline", "CMEK for storage"],
    patterns: ["Visual ETL to BigQuery", "Wrangling data for analytics"],
    examples: "```text\nBuild pipeline: GCS -> Wrangler -> BigQuery sink.\n```",
    troubleshooting: ["Check pipeline logs", "Validate connector credentials", "Monitor Dataproc/Dataflow jobs"],
    lab: ["Create instance", "Publish simple pipeline", "Enable private IP"],
  },
  dataform: {
    overview: {
      what: "{{name}} manages SQL-based data transformations on BigQuery with version control.",
      whenToUse: ["Modeling/transformations in SQL", "Team workflows with code review"],
      whenNotToUse: ["Non-SQL transformations", "Real-time streaming"],
      keyConcepts: ["SQLX files", "Assertions and schedules"],
      costKnobs: ["Underlying BigQuery query cost", "Schedule frequency"],
    },
    setup: {
      console: ["Create repository and workspace", "Connect to BigQuery"],
      gcloud: ["dataform repositories create", "dataform compilations create ..."],
      terraform: ["google_dataform_repository", "Workspace and release configs"],
    },
    pricing: ["Backed by BigQuery usage", "Dataform execution fees per run"],
    security: ["IAM on repo/workspace", "CMEK for warehouse", "Use service accounts"],
    patterns: ["dbt-style transformations", "CI/CD for analytics code"],
    examples: "```sql\nconfig { type: 'table' }\nSELECT * FROM source_table;\n```",
    troubleshooting: ["Check compilation errors", "Validate credentials", "Monitor run history"],
    lab: ["Create repo", "Author SQLX table", "Schedule a run"],
  },
  pubsub: {
    overview: {
      what: "{{name}} is a global messaging service for event ingestion and delivery.",
      whenToUse: ["Fan-out messaging", "Decoupling producers/consumers"],
      whenNotToUse: ["Point-to-point low-latency RPC (use gRPC)", "FIFO strict ordering needs (consider ordering keys)"],
      keyConcepts: ["Topics/subscriptions", "Push vs pull, ordering keys"],
      costKnobs: ["Ingress/egress per message", "Message size and retention", "Subscription type"],
    },
    setup: {
      console: ["Create topic and subscription", "Set retention and dead-letter"],
      gcloud: ["gcloud pubsub topics create {{id}}", "gcloud pubsub subscriptions create {{id}}-sub --topic={{id}}"],
      terraform: ["google_pubsub_topic", "google_pubsub_subscription"],
    },
    pricing: ["Per message volume and data volume", "Retention and egress"],
    security: ["IAM for publishers/subscribers", "VPC-SC for data exfiltration", "Signed push endpoints"],
    patterns: ["Event-driven microservices", "Buffering and fan-out"],
    examples: "```bash\ngcloud pubsub topics publish {{id}} --message='hello'\n```",
    troubleshooting: ["Check subscriber ack/nack rates", "Monitor backlog and flow control", "Validate ordering keys"],
    lab: ["Create topic/sub", "Publish and consume", "Set dead-letter policy"],
  },
  scheduler: {
    overview: {
      what: "{{name}} triggers scheduled jobs via HTTP or Pub/Sub.",
      whenToUse: ["Cron-style tasks", "Triggering Cloud Run/Functions/Workflows"],
      whenNotToUse: ["High-volume queues (use Pub/Sub/Tasks)", "Long-running jobs"],
      keyConcepts: ["Cron schedules", "Retry settings", "Targets"],
      costKnobs: ["Invocation count", "Egress for targets"],
    },
    setup: {
      console: ["Create schedule with target", "Set timezone and retry"],
      gcloud: ["gcloud scheduler jobs create http {{id}} --schedule='*/5 * * * *' --uri=https://example.com", "Pub/Sub target for decoupled processing"],
      terraform: ["google_cloud_scheduler_job", "IAM for invoker"],
    },
    pricing: ["Small per-job charge", "Target service costs apply"],
    security: ["Use OIDC tokens for HTTP targets", "Least-privilege Pub/Sub publishing"],
    patterns: ["Nightly jobs", "Keepalive pings", "Pipeline triggers"],
    examples: "```bash\ngcloud scheduler jobs run {{id}}\n```",
    troubleshooting: ["Check execution logs", "Validate target auth", "Cron timezone correctness"],
    lab: ["Create scheduler job", "Trigger Cloud Run", "Add retry policy"],
  },
  tasks: {
    overview: {
      what: "{{name}} is a managed task queue for async work with rate limiting.",
      whenToUse: ["Background jobs with control over retries", "Worker queues for HTTP handlers"],
      whenNotToUse: ["Pub/Sub fan-out use cases", "Long-running tasks exceeding timeouts"],
      keyConcepts: ["Queues, tasks, leases", "Retry/backoff and rate limits"],
      costKnobs: ["Task count", "Dispatch rate", "Retention"],
    },
    setup: {
      console: ["Create queue", "Configure rate limits"],
      gcloud: ["gcloud tasks queues create {{id}}", "gcloud tasks create-http-task --queue={{id}} --url=https://service.run.app"],
      terraform: ["google_cloud_tasks_queue", "IAM for enqueuers"],
    },
    pricing: ["Per task enqueued and egress", "Retries add calls"],
    security: ["Use OIDC tokens for HTTP targets", "IAM for enqueue role"],
    patterns: ["Reliable background processing", "User-triggered async work"],
    examples: "```bash\ngcloud tasks queues describe {{id}}\n```",
    troubleshooting: ["Check dead-letter queues", "Monitor retry/backoff", "Verify target auth"],
    lab: ["Create queue", "Enqueue HTTP task", "Set retry policy"],
  },
  vertexAI: {
    overview: {
      what: "{{name}} is the unified ML platform for training, tuning, and serving models (incl. search/vector services).",
      whenToUse: ["Custom ML training and deployment", "Using managed APIs with enterprise controls"],
      whenNotToUse: ["Tiny models not needing managed infra", "Ultra-low latency edge (consider Edge TPU)"],
      keyConcepts: ["Datasets/pipelines/endpoints", "Model registry and experiments"],
      costKnobs: ["Training/serving compute", "Prediction volume", "Storage for artifacts"],
    },
    setup: {
      console: ["Enable Vertex AI", "Create dataset/model and deploy to endpoint"],
      gcloud: ["gcloud ai models upload --region=us-central1 --display-name={{id}}", "gcloud ai endpoints deploy-model ..."],
      terraform: ["google_vertex_ai_endpoint/model", "Pipelines resources"],
    },
    pricing: ["Training/serving node hours", "Prediction requests", "Storage"],
    security: ["Service accounts and CMEK", "Private endpoints/VPC", "Data governance with labels and logs"],
    patterns: ["Custom training on GPUs/TPUs", "Batch/online predictions", "Vector search for retrieval"],
    examples: "```bash\ngcloud ai endpoints create --region=us-central1 --display-name={{id}}-endpoint\n```",
    troubleshooting: ["Check training logs", "Monitor endpoint latency", "Validate service account access to buckets"],
    lab: ["Upload a model", "Deploy endpoint", "Run a prediction"]
  },
  vertexStudio: {
    overview: {
      what: "{{name}} is the UI suite for prototyping generative models and prompts.",
      whenToUse: ["Rapid prototyping of generative AI", "Sharing prompt experiments"],
      whenNotToUse: ["Full production training (use pipelines)", "Non-GenAI workloads"],
      keyConcepts: ["Prompt design, evaluations", "Model garden"],
      costKnobs: ["Token usage for prompts", "Notebook/runtime usage"],
    },
    setup: {
      console: ["Open Vertex AI Studio", "Choose model and create prompt"],
      gcloud: ["Manage models/endpoints via API when operationalizing", "Export prompts to code"],
      terraform: ["Provision supporting resources like buckets/endpoints"],
    },
    pricing: ["Per-token charges for model usage", "Underlying endpoint/runtime costs"],
    security: ["IAM for model access", "Data residency settings", "Audit prompt usage"],
    patterns: ["Rapid prompt iteration", "Hand-off to pipelines for prod"],
    examples: "```text\nDesign a prompt, log responses, and export SDK snippet.\n```",
    troubleshooting: ["Check model quota", "Monitor token usage", "Validate data governance settings"],
    lab: ["Create prompt", "Evaluate variants", "Export to SDK"]
  },
  vertexWorkbench: {
    overview: {
      what: "{{name}} offers managed notebooks for data science with GCP integration.",
      whenToUse: ["Interactive development with GPUs", "Prototyping before pipelines"],
      whenNotToUse: ["Production serving", "Long idle sessions without budget controls"],
      keyConcepts: ["Managed/colab notebooks", "VPC and accelerator options"],
      costKnobs: ["Notebook machine type and GPUs", "Idle shutdown", "Disk size"],
    },
    setup: {
      console: ["Create Workbench notebook", "Attach VPC and service account"],
      gcloud: ["gcloud workbench instances create {{id}} --machine-type=n1-standard-4", "Set idle shutdown"],
      terraform: ["google_notebooks_instance", "IAM for users"],
    },
    pricing: ["VM and accelerator hours", "Storage"],
    security: ["Private IP notebooks", "Least-privilege service accounts", "CMEK for disks"],
    patterns: ["Data exploration", "Model prototyping"],
    examples: "```bash\ngcloud workbench instances create {{id}} --machine-type=e2-standard-4\n```",
    troubleshooting: ["Check notebook health", "Ensure GPU drivers", "Monitor idle shutdown"],
    lab: ["Create notebook", "Attach GPU", "Connect to BigQuery"]
  },
  aiApi: {
    overview: {
      what: "{{name}} is a managed pre-trained AI API (vision, speech, language, translation, dialog).",
      whenToUse: ["Add AI features without training", "Document/vision/speech processing"],
      whenNotToUse: ["Highly custom domain models requiring training", "Offline edge inference without connectivity"],
      keyConcepts: ["Requests and quotas", "Models/versions and safety filters"],
      costKnobs: ["Requests per unit", "Content size", "Data retention choices"],
    },
    setup: {
      console: ["Enable specific API", "Obtain key or service account"],
      gcloud: ["gcloud services enable {{id}}", "Invoke via curl or client libraries"],
      terraform: ["Enable APIs and manage service accounts/secrets"],
    },
    pricing: ["Per-request pricing varying by feature", "Data storage/retention options"],
    security: ["Use service accounts or API keys stored in Secret Manager", "Set data logging controls", "Apply IAM conditions"],
    patterns: ["Content classification", "Speech/vision processing", "Chatbots with Dialogflow"],
    examples: "```bash\ncurl -X POST https://{{id}}-api.googleapis.com/v1/demo --header 'Authorization: Bearer TOKEN'\n```",
    troubleshooting: ["Check quotas and enabled APIs", "Inspect request payload format", "Handle safety filters/errors"],
    lab: ["Enable API", "Call with sample payload", "Tune request parameters"]
  },
  networkingCore: {
    overview: {
      what: "{{name}} manages private networking (VPC, routing, NAT).",
      whenToUse: ["Isolated networks with subnet control", "Hybrid connectivity with custom routes"],
      whenNotToUse: ["Simple public-only serverless without VPC needs", "Unmanaged flat networks"],
      keyConcepts: ["Subnets, routes, firewalls", "Private Service Connect and VPC peering"],
      costKnobs: ["Egress charges", "NAT IP usage", "Firewall/logging"],
    },
    setup: {
      console: ["Create VPC and subnets", "Configure firewall rules"],
      gcloud: ["gcloud compute networks create {{id}} --subnet-mode=custom", "gcloud compute routers create {{id}}-router --network={{id}}"],
      terraform: ["google_compute_network/subnetwork", "Firewall rules and NAT"],
    },
    pricing: ["Egress and NAT data processing", "Reserved IPs"],
    security: ["Principle of least privilege firewalls", "Flow logs for audit", "Private access to Google APIs"],
    patterns: ["Hub-and-spoke VPC", "Private access for serverless"],
    examples: "```bash\ngcloud compute networks create {{id}} --subnet-mode=custom\n```",
    troubleshooting: ["Check firewall hits", "Route tables", "NAT config for private resources"],
    lab: ["Create custom VPC", "Add NAT", "Test private access"],
  },
  loadBalancing: {
    overview: {
      what: "{{name}} distributes traffic across backends with global/regional options.",
      whenToUse: ["Scale HTTP(S) services", "Expose services with SSL termination"],
      whenNotToUse: ["Pure internal service mesh (use ASM)", "Single VM without HA"],
      keyConcepts: ["Frontend, backend, URL maps", "Health checks"],
      costKnobs: ["Forwarding rules", "Data processing/egress", "CDN/SSL policies"],
    },
    setup: {
      console: ["Create load balancer type", "Attach backends and certificate"],
      gcloud: ["gcloud compute backend-services create {{id}} --protocol=HTTP", "gcloud compute url-maps create ..."],
      terraform: ["google_compute_backend_service", "URL maps, target proxies, forwarding rules"],
    },
    pricing: ["Forwarding rule/CPU + data processing", "SSL certificates usually free"],
    security: ["Use Cloud Armor for WAF", "mTLS/internal LB for east-west", "Least-privilege IAM for updates"],
    patterns: ["Global HTTP(S) LB with CDN", "Internal passthrough for microservices"],
    examples: "```bash\ngcloud compute backend-services list\n```",
    troubleshooting: ["Check health checks", "Validate URL map rules", "Inspect logs for 502/503"],
    lab: ["Create simple HTTP LB", "Attach managed cert", "Enable logging"],
  },
  cdn: {
    overview: {
      what: "{{name}} caches content at edge to accelerate delivery.",
      whenToUse: ["Static assets and APIs needing low latency", "Offloading origin load"],
      whenNotToUse: ["Highly dynamic personalized responses without cache keys", "Private internal-only traffic"],
      keyConcepts: ["Cache keys and TTL", "Signed URLs/cookies"],
      costKnobs: ["Cache hit ratio", "Egress from edge", "Cache fill from origin"],
    },
    setup: {
      console: ["Enable CDN on backend service", "Configure cache policies"],
      gcloud: ["gcloud compute backend-services update {{id}} --enable-cdn", "Set custom cache keys"],
      terraform: ["cdn_policy on backend service", "Signed URL keys"],
    },
    pricing: ["Egress from edge", "Cache fill from origin"],
    security: ["Signed URLs/cookies", "Negative caching for error responses", "Use HTTPS to origins"],
    patterns: ["Static site + Cloud Storage", "API caching"],
    examples: "```bash\ngcloud compute backend-services describe {{id}} --format='get(cdnPolicy)'\n```",
    troubleshooting: ["Check cache hit ratio", "Purge cache when needed", "Validate cache keys"],
    lab: ["Enable CDN", "Set cache TTL", "Test signed URLs"],
  },
  dns: {
    overview: {
      what: "{{name}} is authoritative DNS hosting with private/public zones.",
      whenToUse: ["Manage DNS for domains", "Private DNS for VPCs"],
      whenNotToUse: ["On-prem DNS without forwarders", "As a load balancer alone"],
      keyConcepts: ["Zones and records", "DNSSEC and forwarding"],
      costKnobs: ["Managed zones", "Queries per million", "Logging"],
    },
    setup: {
      console: ["Create public or private zone", "Add records and name servers"],
      gcloud: ["gcloud dns managed-zones create {{id}} --dns-name=example.com.", "gcloud dns record-sets import ..."],
      terraform: ["google_dns_managed_zone", "Record sets"],
    },
    pricing: ["Per-zone monthly fee and query volume"],
    security: ["Enable DNSSEC", "IAM for record changes", "Private zones for internal names"],
    patterns: ["Public domain hosting", "Split-horizon DNS"],
    examples: "```bash\ngcloud dns record-sets list --zone={{id}}\n```",
    troubleshooting: ["Check TTL propagation", "Verify name server delegation", "Inspect policies for private zones"],
    lab: ["Create public zone", "Add A/AAAA records", "Enable DNSSEC"],
  },
  interconnect: {
    overview: {
      what: "{{name}} covers hybrid connectivity (Interconnect, VPN, Connectivity Center).",
      whenToUse: ["Private connectivity to Google Cloud", "Site-to-site VPN or dedicated bandwidth"],
      whenNotToUse: ["Internet-only apps", "Small test workloads without VPN needs"],
      keyConcepts: ["Attachments, VLANs, Cloud Router", "HA pairs"],
      costKnobs: ["Port speed or VPN tunnels", "Egress", "Partner vs dedicated"],
    },
    setup: {
      console: ["Order Interconnect or create VPN", "Attach to Cloud Router"],
      gcloud: ["gcloud compute interconnects describe ...", "gcloud compute vpn-tunnels create ..."],
      terraform: ["google_compute_interconnect_attachment", "google_compute_vpn_tunnel", "Cloud Router"],
    },
    pricing: ["Port fees (Interconnect) or VPN tunnel charges", "Egress"],
    security: ["BGP MD5 for VPN", "Redundant links", "Private IP addressing"],
    patterns: ["Hybrid DC connectivity", "Hub-and-spoke via Connectivity Center"],
    examples: "```bash\ngcloud compute routers list\n```",
    troubleshooting: ["Check BGP sessions", "Monitor tunnel health", "Validate MTU and routes"],
    lab: ["Create HA VPN", "Advertise custom routes", "Test failover"],
  },
  serviceMesh: {
    overview: {
      what: "{{name}} provides service mesh capabilities for traffic policy and security.",
      whenToUse: ["mTLS and traffic shaping between services", "Observability and policy enforcement"],
      whenNotToUse: ["Small apps without sidecar overhead", "Non-microservices architectures"],
      keyConcepts: ["Proxies, control plane", "Policies and telemetry"],
      costKnobs: ["Proxy CPU/memory overhead", "Logging/metrics volume"],
    },
    setup: {
      console: ["Enable mesh on cluster", "Configure gateways and policies"],
      gcloud: ["Install ASM via script", "Apply VirtualService/AuthorizationPolicy"],
      terraform: ["Manage ASM enablement and config via k8s manifests"],
    },
    pricing: ["Based on underlying GKE resources", "Optional managed control plane fees"],
    security: ["mTLS between services", "Authorization policies", "Certificate rotation"],
    patterns: ["Blue/green and canary releases", "Zero-trust service comms"],
    examples: "```yaml\napiVersion: security.istio.io/v1beta1\nkind: AuthorizationPolicy\nmetadata:\n  name: allow-web\nspec:\n  selector:\n    matchLabels:\n      app: web\n  rules:\n  - from:\n    - source:\n        principals: [\"cluster.local/ns/default/sa/web\"]\n```",
    troubleshooting: ["Check proxy sidecar logs", "Validate mTLS status", "Inspect policies for denies"],
    lab: ["Enable mesh", "Deploy sample app", "Add traffic splitting"]
  },
  armor: {
    overview: {
      what: "{{name}} provides L7/L4 DDoS protection and WAF.",
      whenToUse: ["Protecting internet-facing services", "Geo/IP rules and custom WAF"],
      whenNotToUse: ["Pure internal services", "On-prem-only traffic"],
      keyConcepts: ["Security policies", "Preconfigured and custom rules"],
      costKnobs: ["Policy count", "Rule evaluation and logs", "Egress after mitigation"],
    },
    setup: {
      console: ["Create security policy and attach to backend", "Enable managed protection tiers"],
      gcloud: ["gcloud compute security-policies create {{id}}", "gcloud compute security-policies rules create ..."],
      terraform: ["google_compute_security_policy", "Rules attachment"],
    },
    pricing: ["Protection tiers and rule evaluations", "Traffic after mitigation"],
    security: ["Layered with IAM and firewall", "Use rate limiting", "Log to Cloud Logging"],
    patterns: ["Protect HTTP(S) LB", "Bot/OWASP rules"],
    examples: "```bash\ngcloud compute security-policies update {{id}} --enable-layer7-ddos-defense\n```",
    troubleshooting: ["Review preview vs enforce", "Check matched rules in logs", "Tune thresholds"],
    lab: ["Create WAF policy", "Test block/allow", "Enable adaptive protection"],
  },
  ids: {
    overview: {
      what: "{{name}} offers managed intrusion detection and next-gen firewall.",
      whenToUse: ["Inspect traffic for threats", "Segmentation with NGFW rules"],
      whenNotToUse: ["Inline inspection for all traffic without performance planning", "Tiny workloads where cost is high"],
      keyConcepts: ["Mirrored traffic for IDS", "NGFW policies and threat signatures"],
      costKnobs: ["Throughput tier", "Rule set complexity", "Logging volume"],
    },
    setup: {
      console: ["Deploy IDS or NGFW", "Attach to VPC and configure policies"],
      gcloud: ["gcloud ids endpoints create {{id}} --zone=us-central1-a", "gcloud network-firewall-policies create ..."],
      terraform: ["google_cloud_ids_endpoint", "Network firewall policy resources"],
    },
    pricing: ["Per-hour appliance plus data processing", "Logging"],
    security: ["Keep signatures updated", "Least-privilege admin roles", "Isolate management interfaces"],
    patterns: ["East-west traffic inspection", "Segmentation"],
    examples: "```bash\ngcloud ids endpoints list\n```",
    troubleshooting: ["Check mirrored traffic sources", "Monitor throughput", "Validate rule order"],
    lab: ["Create IDS endpoint", "Mirror subnet", "Alert on sample traffic"],
  },
  observability: {
    overview: {
      what: "{{name}} covers logging, metrics, traces, profiling, and error reporting.",
      whenToUse: ["Monitor and debug cloud apps", "SLO/alerting"],
      whenNotToUse: ["Ignoring telemetry until production", "Unstructured logs without parsing"],
      keyConcepts: ["Log-based metrics", "Uptime checks and SLOs", "Traces and profiles"],
      costKnobs: ["Ingestion volume", "Log retention and routing", "Custom metrics and dashboards"],
    },
    setup: {
      console: ["Enable required APIs", "Create dashboards and alerts"],
      gcloud: ["gcloud logging sinks create ...", "gcloud monitoring dashboards create ..."],
      terraform: ["logging sinks/metrics", "monitoring dashboards/alerts"],
    },
    pricing: ["Ingestion/retention for logs", "Metrics writes and alerting", "Trace/profiler sampling"],
    security: ["Route sensitive logs to restricted projects", "Use CMEK for log buckets", "IAM for viewers/editors"],
    patterns: ["Structured JSON logging", "Log-based metrics driving alerts", "Tracing + profiling for latency"],
    examples: "```bash\ngcloud logging read 'resource.type=gce_instance' --limit 5\n```",
    troubleshooting: ["Check exclusion filters", "Validate agents and exporters", "Monitor SLO burn rate"],
    lab: ["Create log-based metric", "Set alerting policy", "Enable tracing/profiling"],
  },
  identity: {
    overview: {
      what: "{{name}} manages identities and access policies (IAM, Cloud Identity, Identity Platform).",
      whenToUse: ["Assign roles to users/service accounts", "Federate identities for apps"],
      whenNotToUse: ["Local unmanaged credentials", "Sharing service account keys"],
      keyConcepts: ["Principals/roles/policies", "Federation and groups"],
      costKnobs: ["Minimal cost for IAM", "Identity Platform MAU pricing"],
    },
    setup: {
      console: ["Create service accounts and roles", "Configure federation/IdP"],
      gcloud: ["gcloud iam service-accounts create {{id}}", "gcloud beta identity groups create ..."],
      terraform: ["google_service_account", "IAM bindings", "identity_platform_* resources"],
    },
    pricing: ["IAM free", "Identity Platform per MAU", "Cloud Identity licensing"],
    security: ["Least privilege", "No long-lived keys", "Use workforce identity federation"],
    patterns: ["Per-service service accounts", "Group-based access", "User auth via Identity Platform"],
    examples: "```bash\ngcloud iam roles describe roles/viewer\n```",
    troubleshooting: ["Check IAM policy bindings", "Use policy simulator", "Audit with Cloud Audit Logs"],
    lab: ["Create service account", "Bind role to group", "Enable IdP login"],
  },
  iap: {
    overview: {
      what: "{{name}} and Access Context Manager secure access to apps without exposing them publicly.",
      whenToUse: ["Protect internal HTTP apps", "Context-aware access policies"],
      whenNotToUse: ["Public anonymous endpoints", "Non-HTTP protocols"],
      keyConcepts: ["IAP-secured resources", "Access levels and device/user attributes"],
      costKnobs: ["Minimal IAP cost", "Egress and LB costs"],
    },
    setup: {
      console: ["Enable IAP on load balancer/backend", "Create access levels"],
      gcloud: ["gcloud iap web enable --resource=<lb> --project=$PROJECT", "gcloud access-context-manager levels create ..."],
      terraform: ["google_iap_web_backend_service", "access_context_manager_access_level"],
    },
    pricing: ["IAP included; pay for underlying LB", "Context-aware access licensing in some tiers"],
    security: ["Enforce HTTPS", "Use groups for access", "Monitor audit logs"],
    patterns: ["Zero-trust access to admin UIs", "Perimeter access with device/user signals"],
    examples: "```bash\ngcloud iap settings get --project=$PROJECT\n```",
    troubleshooting: ["Check signed headers", "Review policy evaluation", "Validate OAuth consent"],
    lab: ["Enable IAP", "Create access level", "Test allowed vs denied"],
  },
  secrets: {
    overview: {
      what: "{{name}} covers secret management and encryption keys (Secret Manager, KMS, HSM).",
      whenToUse: ["Store credentials securely", "Manage encryption keys and rotations"],
      whenNotToUse: ["Embedding secrets in code", "Unencrypted disks"],
      keyConcepts: ["Secret versions", "Key rings/keys", "Envelope encryption"],
      costKnobs: ["Secret access operations", "Key versions and rotations", "HSM protection levels"],
    },
    setup: {
      console: ["Create secret/key ring", "Assign IAM and rotation"],
      gcloud: ["gcloud secrets create {{id}} --replication-policy=automatic", "gcloud kms keys create app-key --keyring=app --location=us"],
      terraform: ["google_secret_manager_secret/version", "google_kms_key_ring/crypto_key"],
    },
    pricing: ["Secret accesses and storage", "KMS key operations", "HSM premium"],
    security: ["Least-privilege access", "Use CMEK for storage/compute", "Audit access logs"],
    patterns: ["Inject secrets via environment", "CMEK for disks and buckets"],
    examples: "```bash\ngcloud secrets versions add {{id}} --data-file=creds.json\n```",
    troubleshooting: ["Check IAM on secrets/keys", "Validate key permissions", "Monitor access logs"],
    lab: ["Create secret and access from Cloud Run", "Create CMEK and apply to bucket", "Set rotation"],
  },
  dlp: {
    overview: {
      what: "{{name}} (Sensitive Data Protection) classifies and de-identifies sensitive data.",
      whenToUse: ["Scan data stores for PII", "Tokenize or mask sensitive fields"],
      whenNotToUse: ["Full database encryption (use KMS)", "Manual regex-only scanning"],
      keyConcepts: ["InfoTypes", "Inspect and de-identify jobs", "Templates"],
      costKnobs: ["Bytes inspected", "Transformations applied", "Custom detectors"],
    },
    setup: {
      console: ["Create inspect template/job", "Configure actions (pub/sub, BigQuery export)"],
      gcloud: ["gcloud dlp jobs create stored-info-type ...", "gcloud dlp jobs create ..."],
      terraform: ["google_data_loss_prevention_* resources"],
    },
    pricing: ["Per-byte inspection and transformation", "Storage for findings"],
    security: ["Limit data access for inspectors", "Use de-identified outputs", "Audit findings access"],
    patterns: ["Compliance scanning", "Tokenization before analytics"],
    examples: "```bash\ngcloud dlp jobs list\n```",
    troubleshooting: ["Check job errors and permissions", "Tune infoTypes to reduce noise", "Monitor cost with sampling"],
    lab: ["Create inspect template", "Scan sample dataset", "Apply tokenization"],
  },
  scc: {
    overview: {
      what: "{{name}} (Security Command Center, Audit Logs, Asset Inventory, Binary Authorization) centralizes risk and governance.",
      whenToUse: ["Security posture management", "Asset discovery and audit trails"],
      whenNotToUse: ["Ignoring findings without response plan", "Non-GCP assets without connectors"],
      keyConcepts: ["Findings sources", "Binauthz policies", "Asset inventory snapshots"],
      costKnobs: ["SCC tier", "Log retention/export", "Policy evaluation volume"],
    },
    setup: {
      console: ["Enable SCC and onboard projects", "Enable Audit Logs and Asset Inventory"],
      gcloud: ["gcloud scc sources list", "gcloud beta binauthz policy export"],
      terraform: ["google_scc_notification_config", "Audit log sinks", "Binauthz policies"],
    },
    pricing: ["SCC Premium vs Standard", "Log storage/export costs"],
    security: ["Separation of duties for security admins", "Enforce binauthz on GKE/Cloud Run", "Export findings to SIEM"],
    patterns: ["Org-level security findings", "Admission control for images"],
    examples: "```bash\ngcloud beta binauthz policy export\n```",
    troubleshooting: ["Check service enablement", "Validate notification configs", "Ensure attestations for deployments"],
    lab: ["Enable SCC", "Create binauthz policy", "Export findings to Pub/Sub"],
  },
  devops: {
    overview: {
      what: "{{name}} covers build, artifact, deploy, workflow, API integration, and events (Cloud Build, Artifact Registry, Cloud Deploy, Workflows, Eventarc, Integration tools, Developer Connect).",
      whenToUse: ["CI/CD pipelines", "Artifact storage", "Event-driven orchestration"],
      whenNotToUse: ["Manual deploys without governance", "Unsupported connectors"],
      keyConcepts: ["Cloud Build steps/triggers", "Release pipelines", "Workflow steps and event routing"],
      costKnobs: ["Build minutes", "Storage for artifacts", "Workflow/Eventarc executions"],
    },
    setup: {
      console: ["Create build triggers and artifact repos", "Define deploy pipelines and workflows"],
      gcloud: ["gcloud builds submit --tag=...", "gcloud deploy apply", "gcloud workflows deploy", "gcloud eventarc triggers create"],
      terraform: ["google_cloudbuild_trigger", "artifact registry repos", "clouddeploy_delivery_pipeline", "google_workflows_workflow", "eventarc triggers"],
    },
    pricing: ["Build minutes and artifacts storage", "Deploy runner charges", "Workflow and trigger executions"],
    security: ["Use separate service accounts per pipeline", "Vulnerability scanning for images", "IAM for deploy approvals"],
    patterns: ["Build -> test -> deploy pipelines", "Event-driven workflows across services", "API gateways fronting services"],
    examples: "```bash\ngcloud builds submit --tag=$REGION-docker.pkg.dev/$PROJECT/app/image:latest\n```",
    troubleshooting: ["Check build logs", "Review deploy rollout status", "Validate trigger permissions"],
    lab: ["Create repo and build trigger", "Store image in Artifact Registry", "Create Cloud Deploy pipeline"],
  },
  apiMgmt: {
    overview: {
      what: "{{name}} manages APIs with gateways, policies, and monetization (API Gateway, Apigee).",
      whenToUse: ["Secure and publish APIs", "Add quotas, keys, and analytics"],
      whenNotToUse: ["Internal-only services without gateway needs", "Ultra-low latency internal calls"],
      keyConcepts: ["Proxies/apis/configs", "Policies (auth, quota, transform)", "Developer portal"],
      costKnobs: ["Requests per API", "Runtime edition (Apigee)", "Egress"],
    },
    setup: {
      console: ["Create API config and gateway/proxy", "Attach auth/quotas"],
      gcloud: ["gcloud api-gateway apis create {{id}}", "gcloud api-gateway gateways create ...", "gcloud apigee apis create"],
      terraform: ["google_api_gateway_api/config/gateway", "apigee organizations/envs/apis"],
    },
    pricing: ["Per-call charges", "Apigee subscription or paygo", "Network egress"],
    security: ["API keys/JWT/OIDC", "mTLS and rate limits", "WAF with Cloud Armor"],
    patterns: ["Secure backend services", "Multi-environment API lifecycle"],
    examples: "```bash\ngcloud api-gateway apis describe {{id}}\n```",
    troubleshooting: ["Check gateway logs", "Validate CORS/auth", "Inspect policy order"],
    lab: ["Create gateway", "Protect with API key", "Add quota policy"],
  },
  billing: {
    overview: {
      what: "{{name}} provides cost management tools and recommendations.",
      whenToUse: ["Track spend and budgets", "Optimize resources with recommendations"],
      whenNotToUse: ["Ignoring cost governance", "Unofficial scripts without permissions"],
      keyConcepts: ["Budgets/alerts", "Committed use discounts", "Recommender insights"],
      costKnobs: ["Discount programs", "Resource rightsizing", "Idle resources"],
    },
    setup: {
      console: ["Set budgets and alerts", "Enable recommender"],
      gcloud: ["gcloud billing budgets create ...", "gcloud recommender recommendations list ..."],
      terraform: ["google_billing_budget", "Recommender exports"],
    },
    pricing: ["No fee for budgets", "Recommendations may suggest savings"],
    security: ["Restrict billing admin roles", "Export billing data to BigQuery", "Use VPC-SC for exports"],
    patterns: ["Cost dashboards", "Rightsizing pipelines"],
    examples: "```bash\ngcloud billing budgets list\n```",
    troubleshooting: ["Check notification channels", "Validate export dataset", "Review recommender applicability"],
    lab: ["Create budget", "Export billing data", "Apply a recommender insight"],
  },
};
