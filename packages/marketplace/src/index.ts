import { DomainListing, HostingProvider, MarketplaceSelection, ProjectType } from "@builder/shared-types";

export interface DomainProviderAdapter {
  search(query: string): Promise<DomainListing[]>;
  checkAvailability(domain: string): Promise<boolean>;
}

export interface HostingProviderAdapter {
  getDetails(): HostingProvider;
  estimatePrice(projectType: string, traffic?: string): Promise<number>;
}

export class MarketplaceEngine {
  private domainProviders: DomainProviderAdapter[] = [];
  private hostingProviders: HostingProviderAdapter[] = [];

  registerDomainProvider(adapter: DomainProviderAdapter): void {
    this.domainProviders.push(adapter);
  }

  registerHostingProvider(adapter: HostingProviderAdapter): void {
    this.hostingProviders.push(adapter);
  }

  async searchDomains(query: string): Promise<DomainListing[]> {
    const results = await Promise.all(
      this.domainProviders.map((p) => p.search(query))
    );
    const flat = results.flat();
    return flat.sort((a, b) => b.score - a.score);
  }

  async recommendHosting(projectType: ProjectType): Promise<HostingProvider[]> {
    const details = await Promise.all(
      this.hostingProviders.map((p) => p.getDetails())
    );
    return details
      .filter((h) => h.supportedProjectTypes.includes(projectType))
      .sort((a, b) => a.pricingTiers[0].priceUsd - b.pricingTiers[0].priceUsd);
  }

  createSelection(projectId: string, domain?: DomainListing, hosting?: HostingProvider): MarketplaceSelection {
    return {
      id: crypto.randomUUID(),
      projectId,
      domain,
      hosting,
    };
  }
}

export { DomainListing, HostingProvider, MarketplaceSelection };
