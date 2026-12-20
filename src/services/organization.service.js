import { NotFoundError, ValidationError } from "../errors/classes/http/http.errors.js";
import { organizationRepository } from "../repositories/organizations.repository.js";
import { getOrganizationId } from "../shared/auth/getOrganizationId.js";

export const organizationService = {
  async getMyOrganization(user, db) {
    const organization_id = getOrganizationId(user);
    const org = await organizationRepository.findById(organization_id, db);

    if (!org) {
      throw new NotFoundError("Organization");
    }

    return org;
  },

  async updateMyOrganization(name, currency, user, db) {
    const organization_id = getOrganizationId(user);

    if(!name && !currency) throw new ValidationError("No fields provided for update")

    const result = await organizationRepository.update(organization_id, name, currency, db);
    if (!result) {
      throw new NotFoundError("Organization");
    }
    return result;
  },
};
