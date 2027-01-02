<?php

namespace App\Repository;

use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Component\Security\Core\Exception\UnsupportedUserException;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Security\Core\User\PasswordUpgraderInterface;

/** @extends ServiceEntityRepository<User> */
class UserRepository extends ServiceEntityRepository implements PasswordUpgraderInterface
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, User::class);
    }

    public function findOneByEmail(string $email): ?User
    {
        return $this->findOneBy(['email' => mb_strtolower(trim($email))]);
    }

    /**
     * Comptes inscrits, du plus récent au plus ancien. Seules trois colonnes sont lues en base.
     *
     * @return list<array{email: string, prenom: string, inscrit: string}>
     */
    public function inscrits(): array
    {
        $rows = $this->createQueryBuilder('u')
            ->select('u.email', 'u.name', 'u.createdAt')
            ->orderBy('u.createdAt', 'DESC')->addOrderBy('u.id', 'DESC')
            ->getQuery()->getArrayResult();

        return array_map(static fn (array $r): array => [
            'email' => $r['email'], 'prenom' => $r['name'], 'inscrit' => $r['createdAt']->format(\DATE_ATOM),
        ], $rows);
    }

    /** Re-hachage automatique quand l'algorithme évolue. */
    public function upgradePassword(PasswordAuthenticatedUserInterface $user, string $newHashedPassword): void
    {
        if (!$user instanceof User) {
            throw new UnsupportedUserException(sprintf('Instances of "%s" are not supported.', $user::class));
        }
        $user->setPassword($newHashedPassword);
        $this->getEntityManager()->flush();
    }
}
